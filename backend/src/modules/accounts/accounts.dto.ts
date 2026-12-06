import { z } from 'zod';

export const changeMyPasswordSchema = z.object({
  current_password: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.'),
  new_password: z
    .string()
    .min(8, 'Mật khẩu mới cần có ít nhất 8 ký tự.')
    .max(72, 'Mật khẩu tối đa 72 ký tự.'),
});

export const createAdminAccountSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Địa chỉ Email không hợp lệ.')
    .transform((v) => v.toLowerCase()),
  full_name: z
    .string()
    .trim()
    .min(2, 'Vui lòng nhập họ tên người quản trị (tối thiểu 2 ký tự).')
    .max(100, 'Họ tên tối đa 100 ký tự.'),
  password: z
    .string()
    .min(8, 'Mật khẩu khởi tạo cần có ít nhất 8 ký tự.')
    .max(72, 'Mật khẩu tối đa 72 ký tự.'),
  role: z.enum(['owner', 'admin', 'staff']).default('admin'),
});

export const updateAdminAccountSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Họ tên cần ít nhất 2 ký tự.')
    .max(100, 'Họ tên tối đa 100 ký tự.')
    .optional(),
  role: z.enum(['owner', 'admin', 'staff']).optional(),
  is_active: z.boolean().optional(),
  new_password: z
    .string()
    .min(8, 'Mật khẩu đặt lại cần có ít nhất 8 ký tự.')
    .max(72, 'Mật khẩu tối đa 72 ký tự.')
    .optional(),
});

export type ChangeMyPasswordDto = z.infer<typeof changeMyPasswordSchema>;
export type CreateAdminAccountDto = z.infer<typeof createAdminAccountSchema>;
export type UpdateAdminAccountDto = z.infer<typeof updateAdminAccountSchema>;
