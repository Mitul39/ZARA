import {
    User as FirebaseUser,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { User } from './firebaseService';

// Auth state listener
export const subscribeToAuthChanges = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Sign up a new user
export const signUp = async (
  email: string, 
  password: string, 
  userData: {
    firstName: string;
    lastName: string;
    phone?: string;
    address?: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  }
): Promise<{ user: FirebaseUser; error?: null } | { user?: null; error: string }> => {
  try {
    // Create the auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const { user } = userCredential;
    
    // Create the user document in Firestore
    const userProfile: Omit<User, 'id'> = {
      email: user.email!,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
      address: userData.address,
      createdAt: new Date()
    };
    
    // Use the Firebase auth UID as the document ID for the user in Firestore
    await setDoc(doc(db, 'users', user.uid), userProfile);
    
    return { user };
  } catch (error: any) {
    console.error('Error signing up:', error);
    const errorMessage = error.message || 'An error occurred during sign up';
    return { error: errorMessage };
  }
};

// Sign in with Google
export const signInWithGoogle = async (): 
  Promise<{ user: FirebaseUser; error?: null } | { user?: null; error: string }> => {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    
    // Check if user exists in our Firestore database
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    // If user doesn't exist, create a new user profile in Firestore
    if (!userDoc.exists()) {
      const userProfile: Omit<User, 'id'> = {
        email: user.email!,
        firstName: user.displayName?.split(' ')[0] || '',
        lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
        createdAt: new Date()
      };
      
      await setDoc(doc(db, 'users', user.uid), userProfile);
    }
    
    return { user };
  } catch (error: any) {
    console.error('Error signing in with Google:', error);
    const errorMessage = error.message || 'An error occurred during Google sign in';
    return { error: errorMessage };
  }
};

// Sign in an existing user
export const signIn = async (email: string, password: string): 
  Promise<{ user: FirebaseUser; error?: null } | { user?: null; error: string }> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user };
  } catch (error: any) {
    console.error('Error signing in:', error);
    const errorMessage = error.message || 'Invalid email or password';
    return { error: errorMessage };
  }
};

// Sign out
export const signOut = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any) {
    console.error('Error signing out:', error);
    return { success: false, error: error.message };
  }
};

// Get current user profile from Firestore
export const getCurrentUserProfile = async (): Promise<User | null> => {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  
  try {
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    if (userDoc.exists()) {
      return {
        id: userDoc.id,
        ...userDoc.data()
      } as User;
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

export default {
  signUp,
  signIn,
  signOut,
  subscribeToAuthChanges,
  getCurrentUserProfile
}; 