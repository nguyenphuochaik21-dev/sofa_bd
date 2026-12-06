import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError, asyncHandler } from '../types/http.js';

const jwks = createRemoteJWKSet(new URL(env.SUPABASE_JWKS_URL));

/**
 * Verifies Supabase ES256 JWT signature via remote JWKS cache and ensures
 * the authenticated user holds an active role in `public.admin_profiles`.
 */
export const requireAdmin = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(
      401,
      'UNAUTHORIZED',
      'Vui lòng đăng nhập tài khoản quản trị để thực hiện thao tác này.'
    );
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new AppError(401, 'INVALID_TOKEN', 'Mã xác thực phiên đăng nhập bị trống.');
  }

  let userId: string | undefined;
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: `${env.SUPABASE_URL}/auth/v1`,
    });
    userId = payload.sub;
  } catch {
    throw new AppError(
      401,
      'TOKEN_EXPIRED_OR_INVALID',
      'Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.'
    );
  }

  if (!userId) {
    throw new AppError(401, 'INVALID_SUBJECT', 'Không xác định được định danh người dùng.');
  }

  const { data: profile, error } = await supabaseAdmin
    .from('admin_profiles')
    .select('id, email, full_name, role, is_active')
    .eq('id', userId)
    .maybeSingle();

  if (error || !profile || !profile.is_active) {
    throw new AppError(
      403,
      'FORBIDDEN_ADMIN_ONLY',
      'Tài khoản của bạn không có quyền truy cập trang quản trị xưởng.'
    );
  }

  req.admin = {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role as 'owner' | 'admin' | 'staff',
  };

  next();
});
