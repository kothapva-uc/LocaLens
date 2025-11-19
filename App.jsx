import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, doc, collection, query, orderBy, onSnapshot, addDoc, updateDoc, arrayUnion, getDocs, setLogLevel } from 'firebase/firestore';

// --- Global Variable Initialization (Mandatory for Canvas Environment) ---
// Note: These variables are provided by the hosting environment.
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// The main, default-exported component must be App
export default function App() {
  const [db, setDb] = useState(null);
  const [auth, setAuth] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [posts, setPosts] = useState([]);
  const [filterLocation, setFilterLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Firebase Initialization and Authentication
  useEffect(() => {
    // Set Firestore log level for debugging
    setLogLevel('error'); // Use 'debug' for detailed logs

    if (Object.keys(firebaseConfig).length === 0) {
      setErrorMessage("Firebase configuration is missing. Cannot initialize the app.");
      return;
    }

    try {
      const app = initializeApp(firebaseConfig);
      const newAuth = getAuth(app);
      const newDb = getFirestore(app);

      setAuth(newAuth);
      setDb(newDb);

      const unsubscribe = onAuthStateChanged(newAuth, async (user) => {
        if (user) {
          setUserId(user.uid);
          setIsAuthReady(true);
        } else {
          // If no user is logged in, attempt to sign in using the custom token or anonymously.
          try {
            if (initialAuthToken) {
              const userCredential = await signInWithCustomToken(newAuth, initialAuthToken);
              setUserId(userCredential.user.uid);
            } else {
              const userCredential = await signInAnonymously(newAuth);
              setUserId(userCredential.user.uid);
            }
          } catch (error) {
            console.error("Firebase sign-in failed:", error);
            setErrorMessage("Failed to authenticate user. Check console for details.");
            setUserId(null);
          } finally {
            setIsAuthReady(true);
          }
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error("Firebase initialization failed:", error);
      setErrorMessage("Failed to initialize Firebase services.");
      setLoading(false);
    }
  }, []);

  // 2. Real-Time Data Listener (onSnapshot)
  useEffect(() => {
    if (db && isAuthReady) {
      // Data stored in the public collection path: /artifacts/{appId}/public/data/posts
      const postsCollectionRef = collection(db, `artifacts/${appId}/public/data/posts`);

      // Use onSnapshot to listen for real-time updates and sort by timestamp descending
      const postsQuery = query(postsCollectionRef, orderBy('timestamp', 'desc'));

      const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
        const fetchedPosts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          // Ensure timestamp is present and converted to Date object if needed
          timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp),
        }));
        setPosts(fetchedPosts);
      }, (error) => {
        console.error("Error fetching posts:", error);
        setErrorMessage("Failed to load posts in real-time.");
      });

      return () => unsubscribe();
    }
  }, [db, isAuthReady]);

  // Derived state for unique locations (used for the filter dropdown)
  const uniqueLocations = useMemo(() => {
    const locations = posts.map(post => post.location.toUpperCase());
    return [...new Set(locations)].sort();
  }, [posts]);

  // Derived state for filtered and sorted posts
  const filteredPosts = useMemo(() => {
    if (!filterLocation) {
      return posts;
    }
    const normalizedFilter = filterLocation.toUpperCase();
    return posts.filter(post => post.location.toUpperCase().includes(normalizedFilter));
  }, [posts, filterLocation]);


  // 3. Post Submission Logic
  const handlePostSubmit = useCallback(async (postData) => {
    if (!db || !userId) {
      setErrorMessage("System not ready or user not logged in.");
      return;
    }

    try {
      const postsCollectionRef = collection(db, `artifacts/${appId}/public/data/posts`);
      await addDoc(postsCollectionRef, {
        ...postData,
        userId: userId,
        timestamp: new Date(),
        comments: [], // Initialize with an empty comments array
        location: postData.location.trim(), // Ensure location is trimmed
        userDisplayName: userId.substring(0, 8), // Simple display name for MVP
      });
      // Clear any previous error message
      setErrorMessage('');

    } catch (error) {
      console.error("Error adding document: ", error);
      setErrorMessage("Failed to submit post. Please try again.");
    }
  }, [db, userId]);


  // 4. Comment Submission Logic
  const handleCommentSubmit = useCallback(async (postId, commentText) => {
    if (!db || !userId) {
      setErrorMessage("System not ready or user not logged in.");
      return;
    }
    if (!commentText.trim()) return;

    try {
      const postRef = doc(db, `artifacts/${appId}/public/data/posts`, postId);
      const newComment = {
        userId: userId,
        userDisplayName: userId.substring(0, 8),
        text: commentText.trim(),
        timestamp: new Date(),
      };

      await updateDoc(postRef, {
        comments: arrayUnion(newComment)
      });

      // Clear any previous error message
      setErrorMessage('');

    } catch (error) {
      console.error("Error adding comment: ", error);
      setErrorMessage("Failed to submit comment. Please try again.");
    }
  }, [db, userId]);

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
          FOMO Feed <span className="text-xl font-normal text-gray-500">| Live Vibe Share</span>
        </h1>
        <div className="text-sm text-gray-500 mt-1 flex justify-between items-center">
          <p>User ID: <span className="font-mono text-gray-800 break-all">{userId || 'N/A'}</span></p>
          <p className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
            Status: {isAuthReady ? 'Connected' : 'Error'}
          </p>
        </div>
        {errorMessage && (
          <div className="mt-3 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-md">
            {errorMessage}
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* --- Left Column: Post Creator --- */}
        <div className="lg:col-span-1">
          <PostCreator userId={userId} onSubmit={handlePostSubmit} />
        </div>

        {/* --- Right Column: Feed and Filters --- */}
        <div className="lg:col-span-2">
          <FilterBar
            uniqueLocations={uniqueLocations}
            filterLocation={filterLocation}
            setFilterLocation={setFilterLocation}
          />
          <PostFeed
            posts={filteredPosts}
            filterLocation={filterLocation}
            uniqueLocations={uniqueLocations}
            onCommentSubmit={handleCommentSubmit}
            currentUserId={userId}
          />
        </div>

      </div>
    </div>
  );
}

// --- Component for Creating a New Post ---
const PostCreator = ({ userId, onSubmit }) => {
  const [eventName, setEventName] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eventName.trim() || !location.trim() || !details.trim()) {
      alert("Please fill in all fields."); // Using simple alert for form validation per instructions.
      return;
    }

    setIsSubmitting(true);
    const postData = { eventName, location, details };
    await onSubmit(postData);

    // Reset form fields
    setEventName('');
    setLocation('');
    setDetails('');
    setIsSubmitting(false);
  };

  return (
    <div className="bg-white shadow-xl rounded-xl p-6 sticky top-8">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">Share a Live Vibe</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="eventName">
            Event Name
          </label>
          <input
            id="eventName"
            type="text"
            placeholder="e.g., Black Friday Sale, Fall Colors Peak"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="location">
            Location (City, State or Zip Code)
          </label>
          <input
            id="location"
            type="text"
            placeholder="e.g., 90210, Smoky Mountains"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="details">
            Vibe Details (Stock, Deals, Crowds)
          </label>
          <textarea
            id="details"
            rows="4"
            placeholder="e.g., Pacsun has 50% off store-wide, new jeans stock just dropped. Minimal crowd right now."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 resize-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !userId}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
        >
          {isSubmitting ? 'Posting...' : 'Post Vibe Now'}
        </button>
        {!userId && <p className="text-red-500 text-center mt-2 text-sm">Waiting for connection...</p>}
      </form>
    </div>
  );
};

// --- Component for Filtering Posts ---
const FilterBar = ({ uniqueLocations, filterLocation, setFilterLocation }) => {
  const handleDropdownChange = (e) => {
    setFilterLocation(e.target.value);
  };

  const handleClearFilter = () => {
    setFilterLocation('');
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
      <h2 className="text-xl font-semibold text-gray-800 whitespace-nowrap">Filter Feed:</h2>
      <div className="w-full sm:w-2/3">
        <select
          value={filterLocation}
          onChange={handleDropdownChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm"
        >
          <option value="">Show All Locations (Sort by Newest)</option>
          {uniqueLocations.map(location => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
      </div>
      <button
        onClick={handleClearFilter}
        disabled={!filterLocation}
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition duration-150 disabled:opacity-50"
      >
        Clear Filter
      </button>
    </div>
  );
};

// --- Component for Displaying the Posts and Comments ---
const PostFeed = ({ posts, filterLocation, uniqueLocations, onCommentSubmit, currentUserId }) => {

  const hasNoMatch = filterLocation && posts.length === 0;

  return (
    <div className="space-y-6">
      {hasNoMatch && (
        <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 rounded-md shadow-md">
          <p className="font-bold">No Live Vibes found for "{filterLocation}" yet!</p>
          <p className="text-sm mt-1">
            Be the first to post a vibe there, or check out our other locations in the dropdown.
          </p>
        </div>
      )}

      {posts.length === 0 && !hasNoMatch && (
         <div className="p-6 text-center bg-white rounded-xl shadow-md">
            <svg className="w-10 h-10 mx-auto text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">No Posts Yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Start by sharing the first live vibe!
            </p>
          </div>
      )}

      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          onCommentSubmit={onCommentSubmit}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
};

// --- Single Post Card Component ---
const PostCard = ({ post, onCommentSubmit, currentUserId }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      onCommentSubmit(post.id, commentText);
      setCommentText('');
    }
  };

  const userInitial = post.userDisplayName ? post.userDisplayName.charAt(0).toUpperCase() : '?';

  return (
    <div className="bg-white shadow-xl rounded-xl border border-gray-100 overflow-hidden">
      {/* Post Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold mr-3">
              {userInitial}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-lg">{post.eventName}</p>
              <p className="text-xs text-gray-500">
                Posted by <span className="font-mono text-xs">{post.userDisplayName}</span> | {timeAgo(post.timestamp)}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center px-3 py-1 text-sm font-medium bg-gray-100 text-gray-800 rounded-full">
             📍 {post.location}
          </span>
        </div>
      </div>

      {/* Post Content */}
      <div className="p-5">
        <p className="text-gray-700 whitespace-pre-wrap">{post.details}</p>
      </div>

      {/* Post Footer - Comments Toggle */}
      <div className="px-5 pb-3 pt-1">
        <button
          onClick={() => setShowComments(!showComments)}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          {showComments ? 'Hide Comments' : `View ${post.comments?.length || 0} Comments`}
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="bg-gray-50 border-t border-gray-200 p-5">
          <h4 className="text-md font-semibold text-gray-700 mb-3">
            Comments ({post.comments?.length || 0})
          </h4>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            {post.comments && [...post.comments].sort((a, b) => a.timestamp - b.timestamp).map((comment, index) => (
              <div key={index} className="flex items-start text-sm bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                <div className="h-6 w-6 flex items-center justify-center rounded-full bg-gray-200 text-gray-600 font-bold mr-2 text-xs">
                  {comment.userDisplayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">
                    {comment.userDisplayName}
                    <span className="font-normal text-gray-500 ml-2 text-xs">{timeAgo(comment.timestamp)}</span>
                  </p>
                  <p className="text-gray-700 mt-0.5 whitespace-pre-wrap">{comment.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="mt-4 flex gap-2">
            <input
              type="text"
              placeholder="Add your comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-grow p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              required
              disabled={!currentUserId}
            />
            <button
              type="submit"
              disabled={!currentUserId || !commentText.trim()}
              className="bg-indigo-500 text-white p-2 rounded-lg text-sm font-medium hover:bg-indigo-600 transition disabled:opacity-50"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
};