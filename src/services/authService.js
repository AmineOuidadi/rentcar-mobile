import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

/**
 * Register a new user
 */
export const registerUser = async (email, password, name) => {
  let userCredential = null;
  try {
    // Create user with Firebase Authentication
    userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update user profile with name
    await updateProfile(user, { displayName: name });

    // Create user document in Firestore with role 'user'
    await setDoc(doc(db, 'users', user.uid), {
      name: name,
      email: email,
      role: 'user',
      createdAt: new Date().toISOString()
    });

    console.log('User registered successfully:', user.uid);
    return { success: true, user };
  } catch (error) {
    console.error('Registration error:', error.code, error.message);
    
    // If user was created in Auth but Firestore failed, delete the user
    if (userCredential) {
      try {
        await userCredential.user.delete();
        console.log('User deleted from Auth due to Firestore error');
      } catch (deleteError) {
        console.error('Could not delete user from Auth:', deleteError.message);
      }
    }
    
    return { success: false, error: error.message };
  }
};

/**
 * Login user
 */
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Logout user
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get user data from Firestore
 */
export const getUserData = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { success: true, data: userDoc.data() };
    }
    return { success: false, error: 'User not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
