import { useState, useEffect } from 'react';
import { initializeFirebase } from './services/firebaseService';
import { useAuth } from './hooks/useAuth';
import { usePosts } from './hooks/usePosts';
import { useLocations } from './hooks/useLocations';
import { PostCreator } from './components/PostCreator';
import { FilterBar } from './components/FilterBar';
import { PostFeed } from './components/PostFeed';
import { APP_NAME, APP_TAGLINE } from './utils/constants';

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState('');

  // Initialize Firebase
  useEffect(() => {
    (async () => {
      try {
        await initializeFirebase();
        setIsInitialized(true);
      } catch (error) {
        console.error('Firebase init error:', error);
        setInitError('Failed to initialize app. Please refresh.');
        setIsInitialized(true);
      }
    })();
  }, []);

  const { userId, isAuthReady, error: authError } = useAuth();
  const { posts, loading, error: postsError, submitPost, submitComment } = usePosts();
  const { locations, error: locationsError } = useLocations();

  const [filterLocation, setFilterLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredPosts = filterLocation
    ? posts.filter(post => post.location.toUpperCase().includes(filterLocation.toUpperCase()))
    : posts;

  const handlePostSubmit = async (postData) => {
    if (!userId) return;
    setIsSubmitting(true);
    try {
      await submitPost(postData, userId);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommentSubmit = async (postId, commentData) => {
    if (!userId) return;
    await submitComment(postId, commentData, userId);
  };

  const errorMessage = initError || authError || postsError || locationsError;

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
        <p className="ml-3 text-lg text-gray-700">Initializing app...</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
        <p className="ml-3 text-lg text-gray-700">Connecting to the feed...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans p-4 sm:p-6 md:p-8">
      <header className="bg-white shadow-lg rounded-xl p-4 mb-6">
        <h1 className="text-3xl font-extrabold text-indigo-700">
          {APP_NAME} <span className="text-xl font-normal text-gray-500">| {APP_TAGLINE}</span>
        </h1>
        <div className="text-sm text-gray-500 mt-1 flex justify-between items-center">
          <p>User ID: <span className="font-mono text-gray-800 break-all">{userId || 'N/A'}</span></p>
          <p className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
            Status: {isAuthReady ? 'Connected' : 'Connecting...'}
          </p>
        </div>
        {errorMessage && (
          <div className="mt-3 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-md">
            {errorMessage}
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Post Creator */}
        <div className="lg:col-span-1">
          <PostCreator userId={userId} onSubmit={handlePostSubmit} isSubmitting={isSubmitting} />
        </div>

        {/* Right Column: Feed and Filters */}
        <div className="lg:col-span-2">
          <FilterBar
            locations={locations}
            filterLocation={filterLocation}
            setFilterLocation={setFilterLocation}
          />
          <PostFeed
            posts={filteredPosts}
            filterLocation={filterLocation}
            locations={locations}
            onCommentSubmit={handleCommentSubmit}
            currentUserId={userId}
          />
        </div>
      </div>
    </div>
  );
}
