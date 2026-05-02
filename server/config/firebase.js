import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load Firebase service account credentials
let serviceAccount;

if (process.env.FIREBASE_CONFIG) {
  // Production: Read from environment variable
  serviceAccount = JSON.parse(process.env.FIREBASE_CONFIG);
} else {
  // Development: Read from file
  serviceAccount = JSON.parse(
    readFileSync(join(__dirname, 'firebaseConfig.json'), 'utf8')
  );
}

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'edusphere-e4c90.firebasestorage.app'
  });
}

const bucket = admin.storage().bucket();

export { admin, bucket };
export default admin;