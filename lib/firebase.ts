import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics, isSupported } from "firebase/analytics";
import { getDatabase } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCrrJL7BrUW3iOLNSqlKjfrttsZ1MUktmc",
    authDomain: "protrack-3812a.firebaseapp.com",
    databaseURL: "https://protrack-3812a-default-rtdb.firebaseio.com",
    projectId: "protrack-3812a",
    storageBucket: "protrack-3812a.firebasestorage.app",
    messagingSenderId: "1044959015348",
    appId: "1:1044959015348:web:6d19e5cc03505486d802e1",
    measurementId: "G-KBFZTK49MH"
};

// Initialize Firebase
let app: any;
let db: any;
let auth: any;
let analytics: any;
let rtdb: any;
const googleProvider = new GoogleAuthProvider();

try {
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }

    db = getFirestore(app);
    auth = getAuth(app);
    rtdb = getDatabase(app);

    // Initialize Analytics only on the client side
    if (typeof window !== 'undefined') {
        isSupported().then((supported) => {
            if (supported) {
                analytics = getAnalytics(app);
            }
        });
    }

} catch (e) {
    console.error("Firebase initialization failed:", e);
}

// Keep these for backward compatibility with the rest of the app if needed, 
// or update the app to use the new config directly.
// The previous code used window.__app_id, we can default to the projectId from config
const appId = firebaseConfig.projectId;
const initialAuthToken = null; // No longer simulating canvas auth token

export { app, db, auth, analytics, googleProvider, appId, initialAuthToken, rtdb };
