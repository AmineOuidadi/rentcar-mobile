import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBx7vQ9MR93akUPzew8T3AXPeKEJuf9N4w",
  authDomain: "rentcarapp-c311a.firebaseapp.com",
  projectId: "rentcarapp-c311a",
  storageBucket: "rentcarapp-c311a.firebasestorage.app",
  messagingSenderId: "751120783874",
  appId: "1:751120783874:web:a53ad2460ea6124595e51b"
};

// Initialize Firebase (prevent re-initialization)
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;