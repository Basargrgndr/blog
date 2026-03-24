// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// Replace with your actual Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyBgI7ZaZgPRqVBgEfQ7OWpyYkiZGM5GBvw",
    authDomain: "blog-d8356.firebaseapp.com",
    projectId: "blog-d8356",
    storageBucket: "blog-d8356.firebasestorage.app",
    messagingSenderId: "639264352927",
    appId: "1:639264352927:web:02f1c5689da2734732d0aa"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };