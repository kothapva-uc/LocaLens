import { PostCard } from './PostCard';
import { LocationSuggestions } from './LocationSuggestions';

export const PostFeed = ({ posts, filterLocation, locations, onCommentSubmit, currentUserId }) => {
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

      {hasNoMatch && <LocationSuggestions searchLocation={filterLocation} />}

      {posts.length === 0 && !hasNoMatch && (
        <div className="p-6 text-center bg-white rounded-xl shadow-md">
          <svg className="w-10 h-10 mx-auto text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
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
