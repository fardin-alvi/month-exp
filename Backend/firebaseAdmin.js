
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const serviceAccount = require('./serviceAccountKey.json');

const firebaseApp = initializeApp({
    credential: cert(serviceAccount)
});

const adminAuth = getAuth(firebaseApp);

console.log("Firebase Admin Initialized Successfully!");

module.exports = { adminAuth };
