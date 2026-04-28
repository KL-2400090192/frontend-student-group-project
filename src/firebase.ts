// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDVHI5IaDT-v15OFo2y4k_6wqgN7f8FsfU",
  authDomain: "fullstackproject-c8960.firebaseapp.com",
  projectId: "fullstackproject-c8960",
  storageBucket: "fullstackproject-c8960.firebasestorage.app",
  messagingSenderId: "319357033798",
  appId: "1:319357033798:web:6508e46c17668861c79947",
  measurementId: "G-KDHWPWVDDM",
};

console.log("Firebase config:", firebaseConfig);

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

if (typeof window !== "undefined") {
  try {
    getAnalytics(app);
  } catch (error) {
    // Analytics may fail in non-browser environments; ignore silently
  }
}