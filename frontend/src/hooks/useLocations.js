import { useState, useEffect } from 'react';
import { subscribeToUniqueLocations, subscribeToLocationRequests } from '../services/locationService';

export const useLocations = () => {
  const [locations, setLocations] = useState([]);
  const [locationRequests, setLocationRequests] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToUniqueLocations(
      (fetchedLocations) => {
        setLocations(fetchedLocations);
        setError(null);
      },
      (err) => {
        console.error('Error fetching locations:', err);
        setError(err.message);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToLocationRequests(
      (fetchedRequests) => {
        setLocationRequests(fetchedRequests);
      },
      (err) => {
        console.error('Error fetching location requests:', err);
      }
    );

    return () => unsubscribe();
  }, []);

  return { locations, locationRequests, error };
};
