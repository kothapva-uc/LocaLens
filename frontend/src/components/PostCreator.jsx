import { useState } from 'react';
import { FORM_VALIDATION, ERROR_MESSAGES } from '../utils/constants';

export const PostCreator = ({ userId, onSubmit, isSubmitting = false }) => {
  const [eventName, setEventName] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const validateForm = () => {
    if (!eventName.trim() || !location.trim() || !details.trim()) {
      setError(ERROR_MESSAGES.FILL_ALL_FIELDS);
      return false;
    }
    if (eventName.length < FORM_VALIDATION.EVENT_NAME_MIN || eventName.length > FORM_VALIDATION.EVENT_NAME_MAX) {
      setError(ERROR_MESSAGES.INVALID_EVENT_NAME);
      return false;
    }
    if (location.length < FORM_VALIDATION.LOCATION_MIN || location.length > FORM_VALIDATION.LOCATION_MAX) {
      setError(ERROR_MESSAGES.INVALID_LOCATION);
      return false;
    }
    if (details.length < FORM_VALIDATION.DETAILS_MIN || details.length > FORM_VALIDATION.DETAILS_MAX) {
      setError(ERROR_MESSAGES.INVALID_DETAILS);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    try {
      await onSubmit({ eventName, location, details });
      setEventName('');
      setLocation('');
      setDetails('');
    } catch (err) {
      setError(ERROR_MESSAGES.POST_FAILED);
    }
  };

  return (
    <div className="bg-white shadow-xl rounded-xl p-6 sticky top-8">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">Share a Live Vibe</h2>
      {error && (
        <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-md">
          {error}
        </div>
      )}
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
