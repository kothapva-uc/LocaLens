import { useState, useEffect } from 'react';
import { initializeFirebase, onAuthChange, signInAnon, signInWithToken } from '../services/firebaseService';

export const useAuth = (initialToken = null) => {
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribe;

    const setupAuth = async () => {
      try {
        // Ensure Firebase is initialized
        await initializeFirebase();

        // Set up auth state listener
        unsubscribe = await onAuthChange(async (user) => {
          if (user) {
            setUserId(user.uid);
            setIsAuthReady(true);
          } else {
            try {
              if (initialToken) {
                const userCredential = await signInWithToken(initialToken);
                setUserId(userCredential.user.uid);
              } else {
                const userCredential = await signInAnon();
                setUserId(userCredential.user.uid);
              }
            } catch (err) {
              console.error('Auth error:', err);
              setError(err.message);
            } finally {
              setIsAuthReady(true);
            }
          }
        });
      } catch (err) {
        console.error('Setup auth error:', err);
        setError(err.message);
        setIsAuthReady(true);
      }
    };

    setupAuth();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [initialToken]);

  return { userId, isAuthReady, error };
};
