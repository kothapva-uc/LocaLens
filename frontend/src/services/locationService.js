import { getFirestore, collection, query, orderBy, onSnapshot, addDoc, getDocs } from 'firebase/firestore';
import { initializeFirebase } from './firebaseService';

const LOCATION_REQUESTS_COLLECTION = 'locationRequests';

const ensureFirebaseInitialized = async () => {
  try {
    await initializeFirebase();
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
};

export const subscribeToUniqueLocations = (callback, errorCallback) => {
  (async () => {
    try {
      await ensureFirebaseInitialized();
      const db = getFirestore();
      const postsRef = collection(db, 'posts');

      return onSnapshot(postsRef, (snapshot) => {
        const locations = snapshot.docs
          .map(doc => doc.data().location?.toUpperCase())
          .filter(Boolean);
        const uniqueLocations = [...new Set(locations)].sort();
        callback(uniqueLocations);
      }, errorCallback);
    } catch (error) {
      console.error('Error setting up locations subscription:', error);
      errorCallback(error);
    }
  })();

  return () => {};
};

export const requestLocation = async (locationData) => {
  try {
    await ensureFirebaseInitialized();
    const db = getFirestore();
    const requestsRef = collection(db, LOCATION_REQUESTS_COLLECTION);

    return addDoc(requestsRef, {
      ...locationData,
      timestamp: new Date(),
      status: 'pending',
    });
  } catch (error) {
    console.error('Error requesting location:', error);
    throw error;
  }
};

export const getLocationRequests = async () => {
  try {
    await ensureFirebaseInitialized();
    const db = getFirestore();
    const requestsRef = collection(db, LOCATION_REQUESTS_COLLECTION);
    const q = query(requestsRef, orderBy('timestamp', 'desc'));

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp),
    }));
  } catch (error) {
    console.error('Error getting location requests:', error);
    throw error;
  }
};

export const subscribeToLocationRequests = (callback, errorCallback) => {
  (async () => {
    try {
      await ensureFirebaseInitialized();
      const db = getFirestore();
      const requestsRef = collection(db, LOCATION_REQUESTS_COLLECTION);
      const q = query(requestsRef, orderBy('timestamp', 'desc'));

      return onSnapshot(q, (snapshot) => {
        const requests = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp),
        }));
        callback(requests);
      }, errorCallback);
    } catch (error) {
      console.error('Error setting up location requests subscription:', error);
      errorCallback(error);
    }
  })();

  return () => {};
};

export const findNearbyLocations = (searchLocation, allLocations, maxDistance = 3) => {
  const searchLower = searchLocation.toLowerCase();
  return allLocations.filter(loc => {
    const locLower = loc.toLowerCase();
    const distance = levenshteinDistance(searchLower, locLower);
    return distance <= maxDistance && distance > 0;
  });
};

const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[str2.length][str1.length];
};
