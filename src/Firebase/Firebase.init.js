// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCptED7z2ZuapnrMHpLTu9oQRimvvABjRo",
  authDomain: "month-exp.firebaseapp.com",
  projectId: "month-exp",
  storageBucket: "month-exp.firebasestorage.app",
  messagingSenderId: "586032163835",
  appId: "1:586032163835:web:9969becc1e45ebe5fbb95e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);