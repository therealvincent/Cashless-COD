import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// REPLACE THESE VALUES WITH YOUR REAL CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBA2XvX_9_ntTG48NrJuCM9cOgW1N9v-T0", // EXAMPLE KEY
  authDomain: "inspirerider.firebaseapp.com",
  projectId: "inspirerider",
  storageBucket: "inspirerider.firebasestorage.app",
  messagingSenderId: "429454247334",
  appId: "1:429454247334:web:1d73cef211e2a2ccdc7b67",
  measurementId: "G-FQ4GVVRPZ5"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// EXPORT THE DATABASE (CRITICAL)
export const db = getFirestore(app);