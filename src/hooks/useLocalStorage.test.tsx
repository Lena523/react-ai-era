import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CurrentUnits, SavedLocation } from '@app-types';
import { useLocalStorage } from './useLocalStorage';

const metricUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  apparent_temperature: '°C',
  wind_speed_10m: 'km/h',
  precipitation: 'mm',
};

const imperialUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°F',
  relative_humidity_2m: '%',
  apparent_temperature: '°F',
  wind_speed_10m: 'mph',
  precipitation: 'inch',
};

const minskLocation: SavedLocation = {
  id: 'minsk-1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: metricUnits,
  weather: {
    tempC: 18,
    code: 0,
    fetchedAt: 1700000000000,
  },
  status: 'idle',
};

const pechiLocation: SavedLocation = {
  id: 'pechi-2',
  name: 'Pechi',
  latitude: 19.4,
  longitude: -99.1,
  units: metricUnits,
  weather: {
    tempC: 24,
    code: 1,
    fetchedAt: 1700000000000,
  },
  status: 'idle',
};

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with an empty list and persists it to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage());

    expect(result.current.savedLocations).toEqual([]);
    expect(JSON.parse(localStorage.getItem('locations-list') ?? 'null')).toEqual([]);
  });

  it('adds a location with normalized idle status and clears error', () => {
    const { result } = renderHook(() => useLocalStorage());

    act(() => {
      result.current.dispatch({
        type: 'add',
        payload: { ...minskLocation, status: 'loading', error: 'stale error' },
      });
    });

    expect(result.current.savedLocations).toEqual([
      { ...minskLocation, status: 'idle', error: undefined },
    ]);
    expect(JSON.parse(localStorage.getItem('locations-list') ?? '[]')).toHaveLength(1);
  });

  it('ignores duplicate location with the same id', () => {
    const { result } = renderHook(() => useLocalStorage());

    act(() => {
      result.current.dispatch({ type: 'add', payload: minskLocation });
      result.current.dispatch({
        type: 'add',
        payload: { ...minskLocation, name: 'Minsk Updated' },
      });
    });

    expect(result.current.savedLocations).toHaveLength(1);
    expect(result.current.savedLocations[0].name).toBe('Minsk');
  });

  it('removes only the location matching the given id', () => {
    const { result } = renderHook(() => useLocalStorage());

    act(() => {
      result.current.dispatch({ type: 'add', payload: minskLocation });
      result.current.dispatch({ type: 'add', payload: pechiLocation });
    });

    act(() => {
      result.current.dispatch({
        type: 'remove',
        payload: { id: minskLocation.id },
      });
    });

    expect(result.current.savedLocations).toEqual([
      { ...pechiLocation, status: 'idle', error: undefined },
    ]);
    expect(JSON.parse(localStorage.getItem('locations-list') ?? '[]')).toHaveLength(1);
  });

  it('keeps previous weather and units when refetch only changes status or error', () => {
    const { result } = renderHook(() => useLocalStorage());

    act(() => {
      result.current.dispatch({ type: 'add', payload: minskLocation });
    });

    act(() => {
      result.current.dispatch({
        type: 'refetch',
        payload: {
          id: minskLocation.id,
          name: minskLocation.name,
          status: 'loading',
        },
      });
    });

    expect(result.current.savedLocations[0]).toEqual({
      ...minskLocation,
      status: 'loading',
      error: undefined,
    });

    act(() => {
      result.current.dispatch({
        type: 'refetch',
        payload: {
          id: minskLocation.id,
          name: minskLocation.name,
          status: 'error',
          error: 'Network error',
        },
      });
    });

    expect(result.current.savedLocations[0]).toEqual({
      ...minskLocation,
      status: 'error',
      error: 'Network error',
    });
  });

  it('updates name, weather, and units on successful refetch without affecting other items', () => {
    const { result } = renderHook(() => useLocalStorage());
    const updatedWeather = {
      tempC: 68,
      code: 3,
      fetchedAt: 1700000005000,
    };

    act(() => {
      result.current.dispatch({ type: 'add', payload: minskLocation });
      result.current.dispatch({ type: 'add', payload: pechiLocation });
    });

    act(() => {
      result.current.dispatch({
        type: 'refetch',
        payload: {
          id: minskLocation.id,
          name: 'Минск',
          status: 'success',
          weather: updatedWeather,
          units: imperialUnits,
        },
      });
    });

    expect(result.current.savedLocations[0]).toEqual({
      ...minskLocation,
      name: 'Минск',
      status: 'success',
      error: undefined,
      weather: updatedWeather,
      units: imperialUnits,
    });
    expect(result.current.savedLocations[1]).toEqual({
      ...pechiLocation,
      status: 'idle',
      error: undefined,
    });
  });

  it('restores saved locations from localStorage on initial render', () => {
    localStorage.setItem(
      'locations-list',
      JSON.stringify([{ ...minskLocation, status: 'loading', error: 'old error' }]),
    );

    const { result } = renderHook(() => useLocalStorage());

    expect(result.current.savedLocations).toHaveLength(1);
    expect(result.current.savedLocations[0].id).toBe(minskLocation.id);
    expect(result.current.savedLocations[0].status).toBe('idle');
    expect(result.current.savedLocations[0].error).toBeUndefined();
  });
});
