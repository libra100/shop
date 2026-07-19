// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCfo1lZapLv7Mzalkz624DXydtTXGJelOA",
  authDomain: "wanxin.firebaseapp.com",
  databaseURL: "https://wanxin-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "wanxin",
  storageBucket: "wanxin.appspot.com",
  messagingSenderId: "552881077767",
  appId: "1:552881077767:web:6fa6273824ef6fd8aef4a2"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const auth = getAuth(app);
