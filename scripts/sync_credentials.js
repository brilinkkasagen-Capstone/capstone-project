const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const envContent = fs.readFileSync(path.join(__dirname, '../.env.local'), 'utf8');
const match = envContent.match(/DATABASE_URL=([^\r\n]+)/);
const databaseUrl = match[1].trim();

const client = new Client({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  await client.connect();
  console.log('Connected to DB');

  // Update owner@brilink.com
  await client.query(`
    UPDATE auth.users 
    SET encrypted_password = crypt('owner123', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
        raw_user_meta_data = jsonb_set(COALESCE(raw_user_meta_data, '{}'::jsonb), '{role}', '"OWNER"')
    WHERE email = 'owner@brilink.com'
  `);
  console.log('owner@brilink.com set to owner123');

  // Update naufal1@brilink.com
  await client.query(`
    UPDATE auth.users 
    SET encrypted_password = crypt('owner123', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
        raw_user_meta_data = jsonb_set(COALESCE(raw_user_meta_data, '{}'::jsonb), '{role}', '"OWNER"')
    WHERE email = 'naufal1@brilink.com'
  `);
  console.log('naufal1@brilink.com set to owner123');

  // Ensure identities for owner@brilink.com
  const ownerRes = await client.query("SELECT id, email FROM auth.users WHERE email = 'owner@brilink.com'");
  if (ownerRes.rows.length > 0) {
    const u = ownerRes.rows[0];
    await client.query(`
      INSERT INTO auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      VALUES (gen_random_uuid(), '${u.id}', '${u.id}', jsonb_build_object('sub', '${u.id}', 'email', '${u.email}'), 'email', NOW(), NOW(), NOW())
      ON CONFLICT (provider, provider_id) DO NOTHING;
    `);
  }

  // Ensure identities for naufal1@brilink.com
  const naufalRes = await client.query("SELECT id, email FROM auth.users WHERE email = 'naufal1@brilink.com'");
  if (naufalRes.rows.length > 0) {
    const u = naufalRes.rows[0];
    await client.query(`
      INSERT INTO auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      VALUES (gen_random_uuid(), '${u.id}', '${u.id}', jsonb_build_object('sub', '${u.id}', 'email', '${u.email}'), 'email', NOW(), NOW(), NOW())
      ON CONFLICT (provider, provider_id) DO NOTHING;
    `);
  }

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
