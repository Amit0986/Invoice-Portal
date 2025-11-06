
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBdJnKCW0_UE6mfHNh7f16QbISDdsDwmNo",
  authDomain: "invoice-portal-abb89.firebaseapp.com",
  projectId: "invoice-portal-abb89",
  storageBucket: "invoice-portal-abb89.firebasestorage.app",
  messagingSenderId: "180574017601",
  appId: "1:180574017601:web:d28bf705439308a66c8ec0",
  measurementId: "G-0TGD7KEX3B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);

