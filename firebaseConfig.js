// firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAdCMq8N_YsNqrGNGehi11pv_vNhz2sDLo",
  authDomain: "forme-320bd.firebaseapp.com",
  projectId: "forme-320bd",
  storageBucket: "forme-320bd.firebasestorage.app",
  messagingSenderId: "851116465634",
  appId: "1:851116465634:web:0d4abb02b8d1b011346dbb",
  measurementId: "G-6G9XETRC2E"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
