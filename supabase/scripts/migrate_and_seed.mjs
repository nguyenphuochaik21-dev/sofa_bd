/**
 * Phase 1 Supabase Bootstrapper & Verifier
 * - Loads credentials strictly from d:\sofa\.env.local
 * - Applies SQL migrations (001_initial_schema.sql, 002_rls_and_storage_policies.sql) via DIRECT_URL
 * - Seeds authentic Vietnamese craftsmanship catalog (seed_data.sql)
 * - Ensures Supabase Storage buckets ('site-media' public, 'quote-uploads' private)
 * - Provisions Master Admin account in Supabase Auth + public.admin_profiles
 * - Outputs a complete live verification audit
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const envPath = path.join(rootDir, '.env.local');

dotenv.config({ path: envPath });

const verifyOnly = process.argv.includes('--verify-only');

const requiredVars = [
  'SUPABASE_URL',
  'SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SECRET_KEY',
  'DIRECT_URL',
];

for (const key of requiredVars) {
  if (!process.env[key]) {
    console.error(`[ERROR] Missing required environment variable in .env.local: ${key}`);
    process.exit(1);
  }
}

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

async function run() {
  const client = new pg.Client({
    connectionString: process.env.DIRECT_URL,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  console.log('[1/5] Connected to Supabase PostgreSQL (Session Pooler :5432) successfully.');

  try {
    if (!verifyOnly) {
      const schemaSql = fs.readFileSync(
        path.join(rootDir, 'supabase', 'migrations', '001_initial_schema.sql'),
        'utf8'
      );
      const rlsSql = fs.readFileSync(
        path.join(rootDir, 'supabase', 'migrations', '002_rls_and_storage_policies.sql'),
        'utf8'
      );
      const perfIndexesSql = fs.readFileSync(
        path.join(rootDir, 'supabase', 'migrations', '003_performance_indexes.sql'),
        'utf8'
      );
      const seedSql = fs.readFileSync(
        path.join(rootDir, 'supabase', 'seed', 'seed_data.sql'),
        'utf8'
      );

      console.log('[2/5] Applying 001_initial_schema.sql...');
      await client.query(schemaSql);

      console.log('[3/5] Applying 002_rls_and_storage_policies.sql & 003_performance_indexes.sql...');
      await client.query(rlsSql);
      await client.query(perfIndexesSql);

      console.log('[4/5] Ensuring Storage buckets via Supabase Storage API & seeding catalog...');
      const bucketsToEnsure = [
        {
          id: 'site-media',
          options: {
            public: true,
            fileSizeLimit: 15 * 1024 * 1024,
            allowedMimeTypes: [
              'image/jpeg',
              'image/png',
              'image/webp',
              'image/avif',
              'model/gltf-binary',
              'application/octet-stream',
            ],
          },
        },
        {
          id: 'quote-uploads',
          options: {
            public: false,
            fileSizeLimit: 10 * 1024 * 1024,
            allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          },
        },
      ];

      const { data: existingBuckets, error: listBucketsErr } =
        await supabaseAdmin.storage.listBuckets();
      if (listBucketsErr) {
        throw new Error(`Storage listBuckets failed: ${listBucketsErr.message}`);
      }

      for (const b of bucketsToEnsure) {
        const exists = existingBuckets?.some((eb) => eb.id === b.id);
        if (!exists) {
          const { error: createErr } = await supabaseAdmin.storage.createBucket(b.id, b.options);
          if (createErr) throw new Error(`Create bucket ${b.id} failed: ${createErr.message}`);
          console.log(`   -> Created bucket: ${b.id} (public=${b.options.public})`);
        } else {
          const { error: updateErr } = await supabaseAdmin.storage.updateBucket(b.id, b.options);
          if (updateErr) throw new Error(`Update bucket ${b.id} failed: ${updateErr.message}`);
          console.log(`   -> Verified bucket: ${b.id} (public=${b.options.public})`);
        }
      }

      await client.query(seedSql);
      console.log('   -> Seeded Vietnamese site_settings, service_categories, materials, and portfolio_projects.');

      // Provision initial Master Admin user
      const adminEmail = (process.env.ADMIN_INITIAL_EMAIL || 'admin@bocghesofabinhduong.vn').trim();
      const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;

      if (adminPassword) {
        const { data: usersList, error: usersErr } = await supabaseAdmin.auth.admin.listUsers();
        if (usersErr) {
          throw new Error(`Auth admin listUsers failed: ${usersErr.message}`);
        }

        let adminAuthUser = usersList.users.find(
          (u) => u.email?.toLowerCase() === adminEmail.toLowerCase()
        );

        if (!adminAuthUser) {
          const { data: created, error: createUserErr } =
            await supabaseAdmin.auth.admin.createUser({
              email: adminEmail,
              password: adminPassword,
              email_confirm: true,
              app_metadata: { role: 'owner' },
              user_metadata: { full_name: 'Mr. Thuận' },
            });
          if (createUserErr) {
            throw new Error(`Auth admin createUser failed: ${createUserErr.message}`);
          }
          adminAuthUser = created.user;
          console.log(`   -> Created Master Admin Auth user: ${adminEmail}`);
        } else {
          await supabaseAdmin.auth.admin.updateUserById(adminAuthUser.id, {
            password: adminPassword,
            email_confirm: true,
            app_metadata: { role: 'owner' },
            user_metadata: { full_name: 'Mr. Thuận' },
          });
          console.log(`   -> Synced Master Admin Auth user: ${adminEmail}`);
        }

        await client.query(
          `INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
           VALUES ($1, $2, 'Mr. Thuận', 'owner', true)
           ON CONFLICT (id) DO UPDATE SET
             email = EXCLUDED.email,
             full_name = EXCLUDED.full_name,
             role = 'owner',
             is_active = true;`,
          [adminAuthUser.id, adminEmail]
        );
        console.log(`   -> Linked public.admin_profiles (role='owner', is_active=true).`);
      }
    }

    // Step 5: Live Verification Audit
    console.log('[5/5] Running Live Database, RLS & Storage Verification Audit...');
    const tablesCheck = await client.query(`
      SELECT
        c.relname AS table_name,
        c.relrowsecurity AS rls_enabled
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relkind = 'r'
        AND c.relname IN (
          'admin_profiles',
          'site_settings',
          'service_categories',
          'materials',
          'portfolio_projects',
          'quote_requests'
        )
      ORDER BY c.relname;
    `);

    const counts = {};
    for (const row of tablesCheck.rows) {
      const cntRes = await client.query(`SELECT count(*)::int AS cnt FROM public.${row.table_name}`);
      counts[row.table_name] = {
        rls_enabled: row.rls_enabled,
        rows: cntRes.rows[0].cnt,
      };
    }

    const { data: bucketsFinal } = await supabaseAdmin.storage.listBuckets();

    // Also test public publishable client RLS enforcement!
    const supabasePublic = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_PUBLISHABLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    const { data: pubServices, error: pubServicesErr } = await supabasePublic
      .from('service_categories')
      .select('slug, title_vi');
    const { data: pubQuotes, error: pubQuotesErr } = await supabasePublic
      .from('quote_requests')
      .select('id');

    console.log('\n=== SUPABASE PHASE 1 AUDIT SUMMARY ===');
    console.table(counts);
    console.log(
      'Storage Buckets:',
      bucketsFinal?.map((b) => `${b.id} (public=${b.public})`).join(', ')
    );
    console.log(
      `RLS Public Read Check -> service_categories visible: ${pubServices?.length ?? 0} (err=${pubServicesErr?.message ?? 'none'})`
    );
    console.log(
      `RLS Privacy Check     -> quote_requests visible to anon: ${pubQuotes?.length ?? 0} (MUST be 0, err=${pubQuotesErr?.message ?? 'none'})`
    );
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
