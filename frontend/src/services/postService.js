import { getFirestore, collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, arrayUnion, getDocs, where } from 'firebase/firestore';
import { initializeFirebase } from './firebaseService';

const POSTS_COLLECTION = 'posts';

const ensureFirebaseInitialized = async () => {
  try {
    await initializeFirebase();
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
};

export const subscribeToPostsRealtime = (callback, errorCallback) => {
  (async () => {
    try {
      await ensureFirebaseInitialized();
      const db = getFirestore();
      const postsRef = collection(db, POSTS_COLLECTION);
      const q = query(postsRef, orderBy('timestamp', 'desc'));

      return onSnapshot(q, (snapshot) => {
        const posts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp),
        }));
        callback(posts);
      }, errorCallback);
    } catch (error) {
      console.error('Error setting up posts subscription:', error);
      errorCallback(error);
    }
  })();

  return () => {};
};

export const subscribeToPostsByLocation = (location, callback, errorCallback) => {
  (async () => {
    try {
      await ensureFirebaseInitialized();
      const db = getFirestore();
      const postsRef = collection(db, POSTS_COLLECTION);
      const q = query(
        postsRef,
        where('location', '==', location),
        orderBy('timestamp', 'desc')
      );

      return onSnapshot(q, (snapshot) => {
        const posts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp),
        }));
        callback(posts);
      }, errorCallback);
    } catch (error) {
      console.error('Error setting up location posts subscription:', error);
      errorCallback(error);
    }
  })();

  return () => {};
};

export const createPost = async (postData, userId) => {
  try {
    await ensureFirebaseInitialized();
    const db = getFirestore();
    const postsRef = collection(db, POSTS_COLLECTION);

    return addDoc(postsRef, {
      ...postData,
      userId,
      timestamp: new Date(),
      comments: [],
      location: postData.location.trim(),
      userDisplayName: postData.userDisplayName || userId.substring(0, 8),
    });
  } catch (error) {
    console.error('Error creating post:', error);
    throw error;
  }
};

export const addCommentToPost = async (postId, commentData, userId) => {
  try {
    await ensureFirebaseInitialized();
    const db = getFirestore();
    const postRef = doc(db, POSTS_COLLECTION, postId);

    const newComment = {
      userId,
      userDisplayName: commentData.userDisplayName || userId.substring(0, 8),
      text: commentData.text.trim(),
      timestamp: new Date(),
    };

    return updateDoc(postRef, {
      comments: arrayUnion(newComment),
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
};

export const getAllPosts = async () => {
  try {
    await ensureFirebaseInitialized();
    const db = getFirestore();
    const postsRef = collection(db, POSTS_COLLECTION);
    const q = query(postsRef, orderBy('timestamp', 'desc'));

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp),
    }));
  } catch (error) {
    console.error('Error getting all posts:', error);
    throw error;
  }
};
