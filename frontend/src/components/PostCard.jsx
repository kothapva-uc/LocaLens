import { useState } from 'react';
import { timeAgo } from '../utils/dateUtils';
import { FORM_VALIDATION, ERROR_MESSAGES } from '../utils/constants';

export const PostCard = ({ post, onCommentSubmit, currentUserId }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [error, setError] = useState('');

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!commentText.trim()) return;

    if (commentText.length > FORM_VALIDATION.COMMENT_MAX) {
      setError(ERROR_MESSAGES.INVALID_COMMENT);
      return;
    }

    try {
      await onCommentSubmit(post.id, { text: commentText });
      setCommentText('');
    } catch (err) {
      setError(ERROR_MESSAGES.COMMENT_FAILED);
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
            {post.comments && [...post.comments].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)).map((comment, index) => (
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
          {error && (
            <div className="mt-3 p-2 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}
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
