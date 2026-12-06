/**
 * Full-Stack End-to-End Chromium QA & Visual Audit Runner
 * Drives real Google Chrome against http://localhost:5173 + http://localhost:4000 + Supabase Cloud.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
dotenv.config({ path: path.join(rootDir, '.env.local') });

const outDir = process.argv[2] || path.join(rootDir, 'frontend', 'e2e', 'screenshots');

fs.mkdirSync(outDir, { recursive: true });

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SAMPLE_PHOTO = path.join(
  rootDir,
  'frontend',
  'public',
  'assets',
  'before-after',
  'sofa-before.png'
);

async function runE2E() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--headless=new', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const pageErrors = [];
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  page.on('pageerror', (err) => pageErrors.push(err.message));

  try {
    console.log('[E2E 1/6] Opening Customer Atelier Homepage (1440x900)...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(outDir, 'e2e_01_hero_atelier.png') });

    console.log('[E2E 2/6] Testing Before/After Restoration Slider...');
    await page.evaluate(() => {
      document.getElementById('truoc-sau')?.scrollIntoView({ behavior: 'instant' });
    });
    await page.waitForTimeout(500);
    const sliderBtn = page.getByRole('slider');
    await sliderBtn.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outDir, 'e2e_02_before_after.png') });

    console.log('[E2E 3/6] Testing Interactive 3D PBR Seating Studio...');
    await page.evaluate(() => {
      document.getElementById('phong-thu-3d')?.scrollIntoView({ behavior: 'instant' });
    });
    await page.waitForTimeout(2000);
    // Pause continuous autoRotate briefly so screenshot stabilizes instantaneously
    const pauseBtn = page.getByRole('button', { name: /Tạm dừng xoay/i });
    if (await pauseBtn.isVisible()) {
      await pauseBtn.click();
    }
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outDir, 'e2e_03_3d_sofa_cognac.png') });

    // Switch to Executive Chair + Royal Velvet inside #phong-thu-3d
    const studio = page.locator('#phong-thu-3d');
    await studio.getByRole('tab', { name: /Ghế Giám Đốc Ốp Gỗ/i }).click();
    await studio.getByRole('button', { name: /Vải Nhung Tuyết Hoàng Gia/i }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(outDir, 'e2e_04_3d_chair_custom.png') });

    // Click conversion bridge CTA -> Quote Form
    await studio.getByRole('button', { name: /Nhận báo giá cấu hình đang chọn/i }).click();
    await page.waitForTimeout(700);

    console.log('[E2E 4/6] Submitting Live Multipart Quote Request with Chair Photo...');
    await page.fill('#quote-customer-name', 'Anh Tuấn — Kiểm thử E2E');
    await page.fill('#quote-phone', '0908777666');
    await page.getByRole('button', { name: 'TP. Thủ Dầu Một', exact: true }).click();
    await page.setInputFiles('#quote-photos-input', SAMPLE_PHOTO);
    await page.fill('#quote-notes', 'Kiểm thử tự động E2E gửi ảnh ghế sofa và cấu hình 3D.');
    await page
      .getByRole('button', { name: /Gửi yêu cầu báo giá & Đặt lịch xem mẫu miễn phí/i })
      .click();

    await page.getByText(/Đã tiếp nhận yêu cầu khảo sát/i).waitFor({ timeout: 15000 });
    const leadCodeText = await page.locator('text=/BG-\\d{4}-\\d+/').first().textContent();
    console.log(`   -> Created live Quote Lead Code: ${leadCodeText?.trim()}`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(outDir, 'e2e_05_quote_receipt.png') });

    console.log('[E2E 5/6] Checking Mobile Responsive Layout & Sticky Conversion Bar (390x844)...');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    console.log(`   -> Mobile Horizontal Overflow: ${overflow} (MUST BE false)`);
    if (overflow) {
      throw new Error('Detected horizontal overflow on 390px mobile viewport!');
    }
    await page.screenshot({ path: path.join(outDir, 'e2e_06_mobile_hero_stickybar.png') });

    console.log('[E2E 6/6] Verifying Protected Admin Portal (/admin) Login, Signed Photo & Cleanup...');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle' });

    if (!process.env.ADMIN_INITIAL_PASSWORD) {
      throw new Error('Missing ADMIN_INITIAL_PASSWORD in .env.local for E2E test.');
    }
    await page.fill('#admin-email', process.env.ADMIN_INITIAL_EMAIL || 'admin@bocghesofabinhduong.vn');
    await page.fill('#admin-password', process.env.ADMIN_INITIAL_PASSWORD);
    await page.getByRole('button', { name: /Đăng nhập hệ thống quản lý xưởng/i }).click();

    await page.getByText(/Hệ Thống Quản Trị Xưởng — Mr\. Thuận/i).waitFor({ timeout: 15000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(outDir, 'e2e_07_admin_overview.png') });

    // Click into Quotes CRM tab via the recent lead row
    await page.getByText('Anh Tuấn — Kiểm thử E2E').first().click();
    await page.waitForTimeout(1200);

    // Update quote status & VND estimate
    await page.locator('select').first().selectOption('quoted');
    await page.locator('input[type="number"]').fill('15500000');
    await page.getByRole('button', { name: /Lưu cập nhật hồ sơ/i }).click();
    await page.getByText(/Đã lưu cập nhật hồ sơ báo giá/i).waitFor({ timeout: 10000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(outDir, 'e2e_08_admin_crm_detail.png') });

    // Clean up ALL 'Anh Tuấn — Kiểm thử E2E' test leads so production DB stays 100% spotless
    page.on('dialog', (dialog) => dialog.accept());
    while ((await page.getByText('Anh Tuấn — Kiểm thử E2E').count()) > 0) {
      await page.getByText('Anh Tuấn — Kiểm thử E2E').first().click();
      await page.waitForTimeout(400);
      await page.getByRole('button', { name: /Xóa hồ sơ/i }).click();
      await page.waitForTimeout(800);
    }

    console.log(`=== ALL 6 E2E FLOWS PASSED | PageErrors: ${pageErrors.length} ===`);
    if (pageErrors.length > 0) {
      console.error('Page Errors:', pageErrors);
      process.exit(1);
    }
  } finally {
    await browser.close();
  }
}

runE2E().catch((err) => {
  console.error('[E2E FAILED]', err);
  process.exit(1);
});
