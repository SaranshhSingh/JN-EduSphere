import admin from 'firebase-admin';
import { readFileSync } from 'fs';

try {
  console.log('Testing Firebase Admin SDK...\n');
  
  // Load service account
  const serviceAccount = JSON.parse(
    readFileSync('./config/firebaseConfig.json', 'utf8')
  );
  
  console.log('Service Account loaded:');
  console.log('Project ID:', serviceAccount.project_id);
  console.log('Client Email:', serviceAccount.client_email);
  console.log('Private Key ID:', serviceAccount.private_key_id);
  console.log('Private Key (first 50 chars):', serviceAccount.private_key.substring(0, 50) + '...\n');
  
  // Initialize Firebase
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: 'edusphere-e4c90.firebasestorage.app'
    });
    console.log('✅ Firebase Admin initialized successfully\n');
  }
  
  // Test storage bucket access
  const bucket = admin.storage().bucket();
  console.log('Storage bucket name:', bucket.name);
  
  // Try to list files (this will trigger authentication)
  console.log('\nTesting authentication by listing files...');
  const [files] = await bucket.getFiles({ maxResults: 1 });
  console.log('✅ Authentication successful!');
  console.log(`Found ${files.length} file(s) in bucket\n`);
  
  console.log('🎉 Firebase connection is working correctly!');
  process.exit(0);
  
} catch (error) {
  console.error('\n❌ Firebase Error:');
  console.error('Error Code:', error.code);
  console.error('Error Message:', error.message);
  if (error.stack) {
    console.error('\nFull stack trace:');
    console.error(error.stack);
  }
  process.exit(1);
}
