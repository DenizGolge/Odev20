import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace with your actual Firebase config keys
const firebaseConfig = {
  apiKey: 'AIzaSyD300JrFfPT5tAtBDySNd8QmqY5RTeIrm8',
  authDomain: 'odev20-da203.firebaseapp.com',
  projectId: 'odev20-da203',
  storageBucket: 'odev20-da203.firebasestorage.app',
  messagingSenderId: '417939518726',
  appId: '1:417939518726:web:c9aef921dfc4f436521a87',
  measurementId: 'G-L90DWCMGG0',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
