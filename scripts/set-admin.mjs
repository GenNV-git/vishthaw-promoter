/**
 * Vishthaw Promoters — grant admin access
 *
 * Firebase Authentication lets someone create an account, but this project
 * requires an `admin` custom claim before the dashboard or any private data
 * becomes reachable. That claim can only be set from a trusted environment,
 * which is what this script is for.
 *
 * Run:  npm run set-admin your@email.com
 *
 * The person must sign out and back in afterwards for the new claim to
 * appear in their session token.
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

function loadEnv() {
  let raw;
  try {
    raw = readFileSync(resolve(projectRoot, '.env.local'), 'utf8');
  } catch {
    console.error('\n✖ Could not find .env.local in the project root.\n');
    process.exit(1);
  }
  const env = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value.replace(/\\n/g, '\n');
  }
  return env;
}

const email = process.argv[2];

if (!email) {
  console.error('\nUsage:  npm run set-admin your@email.com\n');
  console.error('The account must already exist in Firebase Authentication.');
  console.error('Create it under Authentication → Users → Add user.\n');
  process.exit(1);
}

const env = loadEnv();
const projectId = env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = env.FIREBASE_ADMIN_PRIVATE_KEY;

if (!projectId || !clientEmail || !privateKey) {
  console.error('\n✖ Missing Firebase Admin credentials in .env.local.\n');
  process.exit(1);
}

initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });

async function run() {
  let user;
  try {
    // Looking the user up by email avoids you having to copy a UID by hand.
    user = await getAuth().getUserByEmail(email);
  } catch {
    console.error(`\n✖ No Firebase user found with the email: ${email}`);
    console.error('  Create the account first: Firebase Console →');
    console.error('  Authentication → Users → Add user.\n');
    process.exit(1);
  }

  await getAuth().setCustomUserClaims(user.uid, { admin: true });

  console.log(`\n✓ Admin access granted to ${email}`);
  console.log(`  (user id: ${user.uid})\n`);
  console.log('Important: sign out and sign back in at /admin for the change');
  console.log('to take effect — the claim is baked into the session token.\n');
  process.exit(0);
}

run().catch((err) => {
  console.error('\n✖ Failed:', err.message, '\n');
  process.exit(1);
});
