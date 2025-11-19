import express from 'express';
import { body, validationResult } from 'express-validator';
import { getFirestore } from '../config/firebase.js';
import admin from 'firebase-admin';

const router = express.Router();

// Add comment to post
router.post('/:postId',
  body('text').trim().isLength({ min: 1, max: 500 }),
  body('userId').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const db = getFirestore();
      const { postId } = req.params;
      const { text, userId, userDisplayName } = req.body;

      const postRef = db.collection('posts').doc(postId);

      await postRef.update({
        comments: admin.firestore.FieldValue.arrayUnion({
          userId,
          userDisplayName: userDisplayName || userId.substring(0, 8),
          text: text.trim(),
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
        }),
      });

      res.status(201).json({ message: 'Comment added successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
