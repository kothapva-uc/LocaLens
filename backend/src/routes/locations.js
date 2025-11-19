import express from 'express';
import { body, validationResult } from 'express-validator';
import { getFirestore } from '../config/firebase.js';
import admin from 'firebase-admin';

const router = express.Router();

// Get all unique locations
router.get('/', async (req, res) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('posts').get();
    const locations = snapshot.docs
      .map(doc => doc.data().location?.toUpperCase())
      .filter(Boolean);
    const uniqueLocations = [...new Set(locations)].sort();

    res.json({ locations: uniqueLocations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get location requests
router.get('/requests', async (req, res) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('locationRequests')
      .orderBy('timestamp', 'desc')
      .get();

    const requests = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Request a location
router.post('/request',
  body('requestedLocation').trim().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getFirestore();
      const { requestedLocation, userNote } = req.body;

      const docRef = await db.collection('locationRequests').add({
        requestedLocation: requestedLocation.trim(),
        userNote: userNote || '',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        status: 'pending',
      });

      res.status(201).json({
        id: docRef.id,
        message: 'Location request submitted',
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
