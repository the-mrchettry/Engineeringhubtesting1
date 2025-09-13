

// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, deleteApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";


// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  "projectId": "studio-150372143-30812",
  "appId": "1:916877167853:web:37b0d5dd715c197fb710e4",
  "storageBucket": "studio-150372143-30812.firebasestorage.app",
  "apiKey": "AIzaSyDl8rvEBXarWOiZvTZsNe1zfzxPpuNKGB4",
  "authDomain": "studio-150372143-30812.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "916877167853"
};

// --- Client-side Firebase Initialization ---
// This is now handled in AuthContext.tsx to ensure it only runs on the client.
const getClientApp = () => {
    if (typeof window === 'undefined') {
        return null;
    }
    if (getApps().length) {
        return getApp();
    }
    return initializeApp(firebaseConfig);
};

const app = getClientApp();
const db = app ? getFirestore(app) : null;


export { app, db };
