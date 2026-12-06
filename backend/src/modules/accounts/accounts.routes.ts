import { createClient } from '@supabase/supabase-js';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { supabaseAdmin } from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { adminSensitiveLimiter } from '../../middlewares/rateLimitMiddleware.js';
import { validateBody, validateUuidParam } from '../../middlewares/validateMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';
import {
  changeMyPasswordSchema,
  createAdminAccountSchema,
  updateAdminAccountSchema,
  type ChangeMyPasswordDto,
  type CreateAdminAccountDto,
  type UpdateAdminAccountDto,
} from './accounts.dto.js';

const requireOwner = asyncHandler(async (req, _res, next) => {
  if (!req.admin || req.admin.role !== 'owner') {
    throw new AppError(
      403,
      'FORBIDDEN_OWNER_ONLY',
      'Chỉ tài khoản Chủ xưởng (Owner) mới có quyền thêm, sửa hoặc xóa tài khoản quản trị khác.'
    );
  }
  next();
});

export const adminAccountsRouter = Router();
adminAccountsRouter.use(requireAdmin);

/**
 * GET /api/v1/admin/accounts
 * Lists all workshop admin & staff profiles.
 */
adminAccountsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { data, error } = await supabaseAdmin
      .from('admin_profiles')
      .select('id, email, full_name, role, is_active, created_at, updated_at')
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppError(500, 'ADMIN_ACCOUNTS_FETCH_FAILED', 'Không thể tải danh sách tài khoản quản trị.');
    }

    sendSuccess(res, data ?? []);
  })
);

/**
 * POST /api/v1/admin/accounts/change-password
 * Allows any authenticated active admin to change their own password after verifying current_password.
 */
adminAccountsRouter.post(
  '/change-password',
  adminSensitiveLimiter,
  validateBody(changeMyPasswordSchema),
  asyncHandler(async (req, res) => {
    const currentAdmin = req.admin!;
    const body = req.body as ChangeMyPasswordDto;

    if (body.current_password === body.new_password) {
      throw new AppError(
        400,
        'SAME_PASSWORD',
        'Mật khẩu mới phải khác mật khẩu hiện tại.'
      );
    }

    // Verify current password via a stateless, non-persisted Supabase Auth client
    const verifyClient = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { error: signInErr } = await verifyClient.auth.signInWithPassword({
      email: currentAdmin.email,
      password: body.current_password,
    });

    if (signInErr) {
      throw new AppError(
        400,
        'INVALID_CURRENT_PASSWORD',
        'Mật khẩu hiện tại không chính xác. Vui lòng kiểm tra lại.'
      );
    }

    await verifyClient.auth.signOut({ scope: 'local' });

    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(currentAdmin.id, {
      password: body.new_password,
    });

    if (updateErr) {
      throw new AppError(
        500,
        'PASSWORD_UPDATE_FAILED',
        `Không thể cập nhật mật khẩu mới: ${updateErr.message}`
      );
    }

    sendSuccess(res, {
      updated: true,
      message: 'Đã đổi mật khẩu tài khoản thành công.',
    });
  })
);

/**
 * POST /api/v1/admin/accounts
 * Provisions a new admin / staff account in Supabase Auth + public.admin_profiles (Owner only).
 */
adminAccountsRouter.post(
  '/',
  adminSensitiveLimiter,
  requireOwner,
  validateBody(createAdminAccountSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as CreateAdminAccountDto;

    const { data: existingProfile } = await supabaseAdmin
      .from('admin_profiles')
      .select('id, email')
      .ilike('email', body.email)
      .maybeSingle();

    if (existingProfile) {
      throw new AppError(
        409,
        'EMAIL_ALREADY_EXISTS',
        'Địa chỉ Email này đã được cấp tài khoản quản trị trong hệ thống.'
      );
    }

    // Check if an Auth user already exists without an admin_profile row
    const { data: usersList, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (listErr) {
      throw new AppError(500, 'AUTH_LIST_FAILED', listErr.message);
    }

    const existingAuthUser = usersList.users.find(
      (u) => u.email?.toLowerCase() === body.email.toLowerCase()
    );

    let authUserId: string;
    if (existingAuthUser) {
      const { error: syncErr } = await supabaseAdmin.auth.admin.updateUserById(
        existingAuthUser.id,
        {
          password: body.password,
          email_confirm: true,
          app_metadata: { role: body.role },
          user_metadata: { full_name: body.full_name },
        }
      );
      if (syncErr) {
        throw new AppError(400, 'AUTH_USER_SYNC_FAILED', syncErr.message);
      }
      authUserId = existingAuthUser.id;
    } else {
      const { data: createdAuth, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email: body.email,
        password: body.password,
        email_confirm: true,
        app_metadata: { role: body.role },
        user_metadata: { full_name: body.full_name },
      });
      if (createErr || !createdAuth.user) {
        throw new AppError(
          400,
          'AUTH_USER_CREATE_FAILED',
          createErr?.message ?? 'Không thể khởi tạo tài khoản xác thực.'
        );
      }
      authUserId = createdAuth.user.id;
    }

    const { data: createdProfile, error: profileErr } = await supabaseAdmin
      .from('admin_profiles')
      .insert({
        id: authUserId,
        email: body.email,
        full_name: body.full_name,
        role: body.role,
        is_active: true,
      })
      .select('id, email, full_name, role, is_active, created_at, updated_at')
      .single();

    if (profileErr || !createdProfile) {
      throw new AppError(
        400,
        'ADMIN_PROFILE_CREATE_FAILED',
        profileErr?.message ?? 'Không thể lưu hồ sơ quản trị viên.'
      );
    }

    sendSuccess(res, createdProfile, 201);
  })
);

/**
 * PATCH /api/v1/admin/accounts/:id
 * Updates full_name, role, active status, or resets password for an admin account (Owner only).
 */
adminAccountsRouter.patch(
  '/:id',
  adminSensitiveLimiter,
  requireOwner,
  validateUuidParam('id'),
  validateBody(updateAdminAccountSchema),
  asyncHandler(async (req, res) => {
    const targetId = String(req.params.id);
    const currentAdmin = req.admin!;
    const body = req.body as UpdateAdminAccountDto;

    if (targetId === currentAdmin.id) {
      if (body.is_active === false) {
        throw new AppError(
          400,
          'CANNOT_DEACTIVATE_SELF',
          'Bạn không thể tự khóa tài khoản đang đăng nhập của chính mình.'
        );
      }
      if (body.role && body.role !== 'owner') {
        throw new AppError(
          400,
          'CANNOT_DEMOTE_SELF',
          'Bạn không thể tự hạ quyền Chủ xưởng của tài khoản đang đăng nhập.'
        );
      }
    }

    const { data: existing } = await supabaseAdmin
      .from('admin_profiles')
      .select('id, email, full_name, role, is_active')
      .eq('id', targetId)
      .maybeSingle();

    if (!existing) {
      throw new AppError(404, 'ADMIN_ACCOUNT_NOT_FOUND', 'Không tìm thấy tài khoản quản trị cần cập nhật.');
    }

    if (body.new_password || body.role || body.full_name) {
      const { error: authErr } = await supabaseAdmin.auth.admin.updateUserById(targetId, {
        ...(body.new_password ? { password: body.new_password } : {}),
        ...(body.role ? { app_metadata: { role: body.role } } : {}),
        ...(body.full_name ? { user_metadata: { full_name: body.full_name } } : {}),
      });
      if (authErr) {
        throw new AppError(400, 'AUTH_UPDATE_FAILED', authErr.message);
      }
    }

    const dbUpdates: Record<string, unknown> = {};
    if (body.full_name !== undefined) dbUpdates.full_name = body.full_name;
    if (body.role !== undefined) dbUpdates.role = body.role;
    if (body.is_active !== undefined) dbUpdates.is_active = body.is_active;

    if (Object.keys(dbUpdates).length > 0) {
      const { data: updated, error: dbErr } = await supabaseAdmin
        .from('admin_profiles')
        .update(dbUpdates)
        .eq('id', targetId)
        .select('id, email, full_name, role, is_active, created_at, updated_at')
        .single();

      if (dbErr || !updated) {
        throw new AppError(400, 'ADMIN_PROFILE_UPDATE_FAILED', dbErr?.message ?? 'Lỗi cập nhật hồ sơ.');
      }
      sendSuccess(res, updated);
      return;
    }

    const { data: current } = await supabaseAdmin
      .from('admin_profiles')
      .select('id, email, full_name, role, is_active, created_at, updated_at')
      .eq('id', targetId)
      .single();

    sendSuccess(res, current);
  })
);

/**
 * DELETE /api/v1/admin/accounts/:id
 * Permanently removes a secondary admin/staff account (Owner only, never self).
 */
adminAccountsRouter.delete(
  '/:id',
  adminSensitiveLimiter,
  requireOwner,
  validateUuidParam('id'),
  asyncHandler(async (req, res) => {
    const targetId = String(req.params.id);
    const currentAdmin = req.admin!;

    if (targetId === currentAdmin.id) {
      throw new AppError(
        400,
        'CANNOT_DELETE_SELF',
        'Bạn không thể tự xóa tài khoản đang đăng nhập của chính mình.'
      );
    }

    const { error: dbErr } = await supabaseAdmin
      .from('admin_profiles')
      .delete()
      .eq('id', targetId);

    if (dbErr) {
      throw new AppError(400, 'ADMIN_PROFILE_DELETE_FAILED', dbErr.message);
    }

    const { error: authErr } = await supabaseAdmin.auth.admin.deleteUser(targetId);
    if (authErr) {
      throw new AppError(400, 'AUTH_USER_DELETE_FAILED', authErr.message);
    }

    sendSuccess(res, { deleted: true, id: targetId });
  })
);
