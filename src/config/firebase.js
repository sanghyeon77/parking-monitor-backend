/**
 * Firebase Admin SDK 설정
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

let db = null;
let auth = null;
let messaging = null;

const initializeFirebase = () => {
  try {
    // Firebase Admin SDK 초기화
    let serviceAccount;
    
    // Railway 환경에서는 환경 변수 사용, 로컬에서는 파일 사용
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } else {
      const keyPath = path.resolve(__dirname, '../../serviceAccountKey.json');
      serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    }
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id
    });

    db = admin.firestore();
    auth = admin.auth();
    messaging = admin.messaging();

    console.log('✅ Firebase Admin SDK initialized');
  } catch (error) {
    console.error('❌ Firebase initialization error:', error.message);
    console.log('⚠️ Continuing without Firebase...');
  }
};

const getFirestore = () => {
  if (!db) {
    throw new Error('Firestore not initialized');
  }
  return db;
};

const getAuth = () => {
  if (!auth) {
    throw new Error('Firebase Auth not initialized');
  }
  return auth;
};

const getMessaging = () => {
  if (!messaging) {
    throw new Error('Firebase Messaging not initialized');
  }
  return messaging;
};

module.exports = {
  initializeFirebase,
  getFirestore,
  getAuth,
  getMessaging,
  admin
};
