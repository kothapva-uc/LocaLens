import { useState } from 'react';
import { requestLocation, findNearbyLocations } from '../services/locationService';
import { useLocations } from '../hooks/useLocations';
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '../utils/constants';

export const LocationSuggestions = ({ searchLocation }) => {
  const { locations } = useLocations();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const nearbyLocations = findNearbyLocations(searchLocation, locations);

  const handleRequestLocation = async () => {
    setIsSubmitting(true);
    try {
      await requestLocation({
        requestedLocation: searchLocation,
        userNote: `User is looking for events in ${searchLocation}`,
      });
      setMessage(SUCCESS_MESSAGES.LOCATION_REQUESTED);
      setMessageType('success');
    } catch (err) {
      setMessage(ERROR_MESSAGES.POST_FAILED);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 rounded-md p-4 shadow-md">
      <h3 className="font-semibold text-blue-900 mb-3">Help Us Grow</h3>

      {message && (
        <div className={`mb-3 p-2 rounded text-sm ${messageType === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {nearbyLocations.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-blue-800 mb-2">Similar locations with posts:</p>
          <div className="flex flex-wrap gap-2">
            {nearbyLocations.map(loc => (
              <span key={loc} className="inline-block px-3 py-1 bg-blue-200 text-blue-900 rounded-full text-sm">
                {loc}
              </span>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handleRequestLocation}
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
      >
        {isSubmitting ? 'Submitting...' : `Request Events for ${searchLocation}`}
      </button>
      <p className="text-xs text-blue-700 mt-2">
        Help other users find events in this location by requesting it.
      </p>
    </div>
  );
};
