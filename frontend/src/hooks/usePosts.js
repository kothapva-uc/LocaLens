import { useState, useEffect, useMemo } from 'react';
import { subscribeToPostsRealtime, createPost, addCommentToPost } from '../services/postService';

export const usePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToPostsRealtime(
      (fetchedPosts) => {
        setPosts(fetchedPosts);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching posts:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const submitPost = async (postData, userId) => {
    try {
      await createPost(postData, userId);
      setError(null);
    } catch (err) {
      console.error('Error submitting post:', err);
      setError(err.message);
      throw err;
    }
  };

  const submitComment = async (postId, commentData, userId) => {
    try {
      await addCommentToPost(postId, commentData, userId);
      setError(null);
    } catch (err) {
      console.error('Error submitting comment:', err);
      setError(err.message);
      throw err;
    }
  };

  return { posts, loading, error, submitPost, submitComment };
};
