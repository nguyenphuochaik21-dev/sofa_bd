import { createClient } from '@supabase/supabase-js';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { env } from '../src/config/env.js';
import { supabaseAdmin } from '../src/config/supabase.js';

// Valid minimal 1x1 transparent PNG binary
const VALID_1X1_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

describe('Bọc Lại Ghế Sofa Bình Dương — Backend REST API Integration Suite', () => {
  let adminAccessToken = '';
  let createdQuoteId = '';
  let createdServiceId = '';

  beforeAll(async () => {
    const publicAuthClient = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
    if (!adminPassword) {
      throw new Error('Missing ADMIN_INITIAL_PASSWORD in .env.local for integration test.');
    }

    const { data, error } = await publicAuthClient.auth.signInWithPassword({
      email: process.env.ADMIN_INITIAL_EMAIL || 'admin@bocghesofabinhduong.vn',
      password: adminPassword,
    });

    if (error || !data.session) {
      throw new Error(`Admin sign-in failed in test setup: ${error?.message}`);
    }
    adminAccessToken = data.session.access_token;
  });

  afterAll(async () => {
    if (createdQuoteId) {
      await request(app)
        .delete(`/api/v1/admin/quotes/${createdQuoteId}`)
        .set('Authorization', `Bearer ${adminAccessToken}`);
    }
    if (createdServiceId) {
      await supabaseAdmin.from('service_categories').delete().eq('id', createdServiceId);
    }
  });

  it('GET /api/v1/health returns healthy DB connectivity', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  it('GET /api/v1/settings returns Mr. Thuận brand & Bình Dương hotlines', async () => {
    const res = await request(app).get('/api/v1/settings');
    expect(res.status).toBe(200);
    expect(res.body.data.brand_name).toBe('Bọc Lại Ghế Sofa Bình Dương');
    expect(res.body.data.owner_name).toBe('Mr. Thuận');
    const numbers = res.body.data.hotlines.map((h: { number: string }) => h.number);
    expect(numbers).toContain('0985648122');
    expect(numbers).toContain('0974173066');
  });

  it('GET /api/v1/services, /materials, and /projects return seeded Vietnamese catalog', async () => {
    const [svcRes, matRes, prjRes] = await Promise.all([
      request(app).get('/api/v1/services'),
      request(app).get('/api/v1/materials'),
      request(app).get('/api/v1/projects?beforeAfterOnly=true'),
    ]);

    expect(svcRes.status).toBe(200);
    expect(svcRes.body.data.length).toBeGreaterThanOrEqual(5);

    const singleSvc = await request(app).get(`/api/v1/services/${svcRes.body.data[0].slug}`);
    expect(singleSvc.status).toBe(200);
    expect(Array.isArray(singleSvc.body.data.related_projects)).toBe(true);

    expect(matRes.status).toBe(200);
    expect(matRes.body.data.length).toBeGreaterThanOrEqual(5);
    expect(matRes.body.data[0].pbr_config).toBeDefined();

    expect(prjRes.status).toBe(200);
    expect(prjRes.body.data.length).toBeGreaterThanOrEqual(3);
  });

  it('POST /api/v1/quotes rejects invalid phone numbers and spoofed image signatures', async () => {
    const badPhone = await request(app).post('/api/v1/quotes').send({
      customer_name: 'Anh Minh',
      phone: 'abc',
    });
    expect(badPhone.status).toBe(400);
    expect(badPhone.body.error.code).toBe('VALIDATION_ERROR');

    const spoofedFile = await request(app)
      .post('/api/v1/quotes')
      .field('customer_name', 'Anh Minh')
      .field('phone', '0909123456')
      .attach('photos', Buffer.from('<html>not-an-image</html>'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(spoofedFile.status).toBe(400);
    expect(spoofedFile.body.error.code).toBe('INVALID_FILE_SIGNATURE');
  });

  it('POST /api/v1/quotes accepts multipart customer photo + 3D customizer snapshot', async () => {
    const snapshot = JSON.stringify({
      preset: 'sofa',
      materialCode: 'IT-COWHIDE-COGNAC',
      colorHex: '#9E5A34',
    });

    const res = await request(app)
      .post('/api/v1/quotes')
      .field('customer_name', 'Chị Lan — Test KDC Chánh Nghĩa')
      .field('phone', '0912345678')
      .field('address_area', 'TP. Thủ Dầu Một, Bình Dương')
      .field('customer_notes', 'Cần bọc lại sofa góc chữ L 3m2 da bò Ý.')
      .field('customizer_snapshot', snapshot)
      .field('source', '3d_customizer')
      .attach('photos', VALID_1X1_PNG, {
        filename: 'sofa-hien-tai.png',
        contentType: 'image/png',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.lead_code).toMatch(/^BG-\d{4}-\d{4,}$/);
    expect(res.body.data.uploaded_photos_count).toBe(1);
    createdQuoteId = res.body.data.id;
  });

  it('Enforces 401 on protected /api/v1/admin/* endpoints without valid ES256 token', async () => {
    const [dashRes, quotesRes] = await Promise.all([
      request(app).get('/api/v1/admin/dashboard/summary'),
      request(app).get('/api/v1/admin/quotes'),
    ]);
    expect(dashRes.status).toBe(401);
    expect(quotesRes.status).toBe(401);
  });

  it('Allows authenticated Admin (ES256 JWKS) to view KPIs, signed quote photos, update lead, and run CRUD', async () => {
    const dashRes = await request(app)
      .get('/api/v1/admin/dashboard/summary')
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.adminProfile.role).toBe('owner');
    expect(dashRes.body.data.quotes.total).toBeGreaterThanOrEqual(1);

    const quoteDetail = await request(app)
      .get(`/api/v1/admin/quotes/${createdQuoteId}`)
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(quoteDetail.status).toBe(200);
    expect(quoteDetail.body.data.photo_signed_urls.length).toBe(1);
    expect(quoteDetail.body.data.photo_signed_urls[0]).toContain('token=');

    const patchedQuote = await request(app)
      .patch(`/api/v1/admin/quotes/${createdQuoteId}`)
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({
        status: 'quoted',
        estimated_quote_vnd: 16500000,
        admin_notes: 'Đã gọi tư vấn mẫu da bò Ý Cognac hẹn chiều thứ 7 khảo sát.',
      });
    expect(patchedQuote.status).toBe(200);
    expect(patchedQuote.body.data.status).toBe('quoted');
    expect(patchedQuote.body.data.estimated_quote_vnd).toBe(16500000);

    // Service CRUD round-trip
    const createSvc = await request(app)
      .post('/api/v1/admin/services')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({
        title_vi: 'Bọc Vách Đầu Giường Da Cao Cấp (Test)',
        subtitle_vi: 'May đo vách nệm đầu giường phòng ngủ Master',
        price_from_vnd: 2500000,
        is_active: false,
      });
    expect(createSvc.status).toBe(201);
    expect(createSvc.body.data.slug).toBe('boc-vach-dau-giuong-da-cao-cap-test');
    createdServiceId = createSvc.body.data.id;

    const deleteSvc = await request(app)
      .delete(`/api/v1/admin/services/${createdServiceId}`)
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(deleteSvc.status).toBe(200);
    createdServiceId = '';

    const deleteQuote = await request(app)
      .delete(`/api/v1/admin/quotes/${createdQuoteId}`)
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(deleteQuote.status).toBe(200);
    createdQuoteId = '';
  });

  it('Manages workshop admin accounts, rejects invalid current password, and guards self-deletion', async () => {
    // 1. List existing admin accounts
    const listRes = await request(app)
      .get('/api/v1/admin/accounts')
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);

    const ownerRow = listRes.body.data.find(
      (a: { email: string }) => a.email === 'admin@bocghesofabinhduong.vn'
    );
    expect(ownerRow).toBeDefined();

    // 2. Reject self-deletion and wrong current_password
    const selfDel = await request(app)
      .delete(`/api/v1/admin/accounts/${ownerRow.id}`)
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(selfDel.status).toBe(400);
    expect(selfDel.body.error.code).toBe('CANNOT_DELETE_SELF');

    const badPwdChange = await request(app)
      .post('/api/v1/admin/accounts/change-password')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({
        current_password: 'WrongOldPassword123!',
        new_password: 'AnotherPassword2026!',
      });
    expect(badPwdChange.status).toBe(400);
    expect(badPwdChange.body.error.code).toBe('INVALID_CURRENT_PASSWORD');

    // 3. Provision a secondary staff account, update it, and clean it up
    const tempEmail = `test-staff-${Date.now()}@bocghesofabinhduong.vn`;
    const createAcc = await request(app)
      .post('/api/v1/admin/accounts')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({
        email: tempEmail,
        full_name: 'Nhân Sự Điều Phối (Test)',
        password: 'StaffTempPassword2026!',
        role: 'staff',
      });
    expect(createAcc.status).toBe(201);
    expect(createAcc.body.data.email).toBe(tempEmail);
    expect(createAcc.body.data.role).toBe('staff');

    const tempId = createAcc.body.data.id;

    const patchAcc = await request(app)
      .patch(`/api/v1/admin/accounts/${tempId}`)
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({
        is_active: false,
        new_password: 'UpdatedStaffPassword2026!',
      });
    expect(patchAcc.status).toBe(200);
    expect(patchAcc.body.data.is_active).toBe(false);

    const delAcc = await request(app)
      .delete(`/api/v1/admin/accounts/${tempId}`)
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(delAcc.status).toBe(200);
    expect(delAcc.body.data.deleted).toBe(true);
  });

  it('Enforces pagination meta, PostgREST search sanitization, UUID param validation, and honeypot protection', async () => {
    // 1. Paginated quotes + comma/parenthesis-safe search
    const pagedQuotes = await request(app)
      .get('/api/v1/admin/quotes?page=1&limit=5&search=Thủ, Dầu (Một)')
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(pagedQuotes.status).toBe(200);
    expect(pagedQuotes.body.meta).toMatchObject({ page: 1, limit: 5 });

    // 2. Malformed UUID parameter rejected with clean 400 INVALID_ID
    const badUuid = await request(app)
      .get('/api/v1/admin/quotes/not-a-valid-uuid')
      .set('Authorization', `Bearer ${adminAccessToken}`);
    expect(badUuid.status).toBe(400);
    expect(badUuid.body.error.code).toBe('INVALID_ID');

    // 3. Honeypot bot submission silently dropped without DB/Storage writes
    const botRes = await request(app).post('/api/v1/quotes').send({
      customer_name: 'Spam Bot',
      phone: '0900000000',
      website_url: 'https://spam.example.com',
    });
    expect(botRes.status).toBe(201);
    expect(botRes.body.data.lead_code).toMatch(/-0000$/);
  });
});
