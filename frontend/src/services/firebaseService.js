import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, setLogLevel } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBu6pIqKfCZ_TyEjPMHMHcIU0ee9q9Ugwo',
  authDomain: 'localens-e85d9.firebaseapp.com',
  projectId: 'localens-e85d9',
  storageBucket: 'localens-e85d9.firebasestorage.app',
  messagingSenderId: '928470046916',
  appId: '1:928470046916:web:91e01274614ef81f2b5191',
  measurementId: 'G-HRY2XPZTBQ',
};

let app, auth, db;
let isInitialized = false;
let initPromise = null;

export const initializeFirebase = async () => {
  if (isInitialized) {
    return { app, auth, db };
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      // Check if app is already initialized
      try {
        app = initializeApp(firebaseConfig);
      } catch (e) {
        // App might already be initialized
        if (e.code === 'app/duplicate-app') {
          const { getApps } = await import('firebase/app');
          app = getApps()[0];
        } else {
          throw e;
        }
      }

      auth = getAuth(app);
      db = getFirestore(app);
      setLogLevel('error');
      isInitialized = true;
      console.log('Firebase initialized successfully');
      return { app, auth, db };
    } catch (error) {
      console.error('Firebase initialization failed:', error);
      initPromise = null;
      throw error;
    }
  })();

  return initPromise;
};

export const getFirebaseInstances = async () => {
  if (!isInitialized) {
    await initializeFirebase();
  }
  if (!auth || !db) {
    throw new Error('Firebase not initialized. Call initializeFirebase first.');
  }
  return { auth, db };
};

export const signInAnon = async () => {
  const { auth: authInstance } = await getFirebaseInstances();
  return signInAnonymously(authInstance);
};

export const signInWithToken = async (token) => {
  const { auth: authInstance } = await getFirebaseInstances();
  return signInWithCustomToken(authInstance, token);
};

export const registerUser = async (email, password) => {
  const { auth: authInstance } = await getFirebaseInstances();
  return createUserWithEmailAndPassword(authInstance, email, password);
};

export const loginUser = async (email, password) => {
  const { auth: authInstance } = await getFirebaseInstances();
  return signInWithEmailAndPassword(authInstance, email, password);
};

export const logoutUser = async () => {
  const { auth: authInstance } = await getFirebaseInstances();
  return signOut(authInstance);
};

export const onAuthChange = async (callback) => {
  const { auth: authInstance } = await getFirebaseInstances();
  return onAuthStateChanged(authInstance, callback);
};
