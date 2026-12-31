import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UNITS, type CurrentUnits, type SavedLocation } from '@app-types';
import { translations } from '@/translations';
import useRefetchWeather from '@hooks/useRefetchWeather';
import LocationItem from './location-item';

vi.mock('@hooks/useRefetchWeather', () => ({
  default: vi.fn(),
}));

const t = translations.en;

const metricCurrentUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  apparent_temperature: '°C',
  wind_speed_10m: 'km/h',
  precipitation: 'mm',
};

const baseLocation: SavedLocation = {
  id: 'minsk-1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: metricCurrentUnits,
  status: 'idle',
  weather: {
    tempC: 18.6,
    code: 0,
    fetchedAt: 1700000000000,
  },
};

describe('LocationItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders city name, rounded temperature with unit, and passes props to useRefetchWeather', () => {
    const dispatch = vi.fn();
    const onRefetchSuccess = vi.fn();

    render(
      <LocationItem
        location={baseLocation}
        units={UNITS.metric}
        t={t}
        lang="en"
        dispatch={dispatch}
        onRefetchSuccess={onRefetchSuccess}
      />,
    );

    expect(screen.getByRole('button', { name: /Minsk/iu })).toBeInTheDocument();
    expect(screen.getByText('19°C')).toBeInTheDocument();
    expect(useRefetchWeather).toHaveBeenCalledWith({
      location: baseLocation,
      units: UNITS.metric,
      dispatch,
      onRefetchSuccess,
      t,
      lang: 'en',
    });
  });

  it('dispatches refetch action with loading status when user clicks location info', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();

    render(
      <LocationItem
        location={baseLocation}
        units={UNITS.metric}
        t={t}
        lang="en"
        dispatch={dispatch}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Minsk/iu }));

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({
      type: 'refetch',
      payload: {
        id: baseLocation.id,
        name: baseLocation.name,
        status: 'loading',
      },
    });
  });

  it('dispatches remove action when user clicks remove button', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();

    render(
      <LocationItem
        location={baseLocation}
        units={UNITS.metric}
        t={t}
        lang="en"
        dispatch={dispatch}
      />,
    );

    await user.click(screen.getByRole('button', { name: '✕' }));

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({
      type: 'remove',
      payload: {
        id: baseLocation.id,
      },
    });
  });

  it('hides item buttons while loading', () => {
    render(
      <LocationItem
        location={{ ...baseLocation, status: 'loading' }}
        units={UNITS.metric}
        t={t}
        lang="en"
        dispatch={vi.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: /Minsk/iu })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '✕' })).not.toBeInTheDocument();
  });
});
