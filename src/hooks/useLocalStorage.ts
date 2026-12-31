import type { ActionType, SavedLocation } from '@app-types';
import { useEffect, useReducer } from 'react';
import { initLocations } from '@utils';

function reducer(state: SavedLocation[] | [], action: ActionType): SavedLocation[] {
  switch (action.type) {
    case 'add':
      if (state.some((item) => item.id === action.payload.id)) {
        return state;
      }
      return [...state, { ...action.payload, status: 'idle', error: undefined }];

    case 'remove':
      return state.filter((item) => item.id !== action.payload.id);

    case 'refetch':
      return state.map((item) =>
        item.id === action.payload.id
          ? {
              ...item,
              name: action.payload.name,
              status: action.payload.status,
              error: action.payload.error,
              weather: action.payload.weather ?? item.weather,
              units: action.payload.units ?? item.units,
            }
          : item,
      );

    default:
      return state;
  }
}

export function useLocalStorage() {
  const [savedLocations, dispatch] = useReducer(reducer, undefined, initLocations);

  useEffect(() => {
    localStorage.setItem('locations-list', JSON.stringify(savedLocations));
  }, [savedLocations]);

  return { savedLocations, dispatch };
}
