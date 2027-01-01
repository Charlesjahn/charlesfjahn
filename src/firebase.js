// src/firebase.js
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyBwWxfRwMOGftrCAotjrIDC2Jban6dUegY",
  authDomain: "charles-jahn-portfolio.firebaseapp.com",
  projectId: "charles-jahn-portfolio",
  storageBucket: "charles-jahn-portfolio.firebasestorage.app",
  messagingSenderId: "658995602228",
  appId: "1:658995602228:web:7d63ada75cca0f3ee83b61"
}

const app = initializeApp(firebaseConfig)

export const db = getFirestore(app)
export const auth = getAuth(app)