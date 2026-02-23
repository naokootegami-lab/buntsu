import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBggogdSObovbk5_hwpWwMqXfHxnmV5c1w",
  authDomain: "machiwabi-af4a4.firebaseapp.com",
  projectId: "machiwabi-af4a4",
  storageBucket: "machiwabi-af4a4.firebasestorage.app",
  messagingSenderId: "663409891225",
  appId: "1:663409891225:web:c7e1f680cd5a3383e92508"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
