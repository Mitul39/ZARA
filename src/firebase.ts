import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBgMUAoxP2CeBxb__mYiejWQZHjP-kZgwI",
  authDomain: "zaradb-12997.firebaseapp.com",
  projectId: "zaradb-12997",
  storageBucket: "zaradb-12997.appspot.com",
  messagingSenderId: "464965928983",
  // Note: We're removing the appId since it's not provided
  // Firebase will still function for basic Firestore operations
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

export default app; 