import express from 'express';
import { body, validationResult } from 'express-validator';
import { getFirestore } from '../config/firebase.js';
import admin from 'firebase-admin';

const router = express.Router();

// Get all posts
router.get('/', async (req, res) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('posts')
      .orderBy('timestamp', 'desc')
      .get();

    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get posts by location
router.get('/location/:location', async (req, res) => {
  try {
    const db = getFirestore();
    const { location } = req.params;
    const snapshot = await db.collection('posts')
      .where('location', '==', location)
      .orderBy('timestamp', 'desc')
      .get();

    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new post
router.post('/',
  body('eventName').trim().isLength({ min: 3, max: 100 }),
  body('location').trim().isLength({ min: 2, max: 100 }),
  body('details').trim().isLength({ min: 10, max: 1000 }),
  body('userId').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getFirestore();
      const { eventName, location, details, userId, userDisplayName } = req.body;

      const docRef = await db.collection('posts').add({
        eventName,
        location: location.trim(),
        details,
        userId,
        userDisplayName: userDisplayName || userId.substring(0, 8),
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        comments: [],
      });

      res.status(201).json({
        id: docRef.id,
        message: 'Post created successfully',
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
