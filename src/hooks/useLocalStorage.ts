import type { SavedLocation } from '../types';
import { useState } from 'react';

export function useLocalStorage() {
  const [locations, setLocations] = useState<SavedLocation[]>(() => {
    const locationsData = localStorage.getItem('locations-list');
    return locationsData ? JSON.parse(locationsData) : [];
  });
  const addLocation = ({ ...data }: SavedLocation) => {
    const updatedArray = [...locations, data];
    localStorage.setItem('locations-list', JSON.stringify(updatedArray));
    setLocations(updatedArray);
  };

  return { locations, addLocation };
}
