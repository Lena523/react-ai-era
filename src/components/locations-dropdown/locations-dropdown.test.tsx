import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UNITS, type CurrentUnits, type SavedLocation } from '@app-types';
import { translations } from '@/translations';
import LocationItem from './location-item/location-item';
import LocationsDropDown from './locations-dropdown';

vi.mock('./location-item/location-item', () => ({
  default: vi.fn(({ location }: { location: SavedLocation }) => (
    <div data-testid="location-item">{location.name}</div>
  )),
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

const minskLocation: SavedLocation = {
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

const brestLocation: SavedLocation = {
  id: 'brest-2',
  name: 'Brest',
  latitude: 52.09,
  longitude: 23.68,
  units: metricCurrentUnits,
  status: 'idle',
  weather: {
    tempC: 20.1,
    code: 1,
    fetchedAt: 1700000001000,
  },
};

describe('LocationsDropDown', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders a LocationItem for each location and forwards props', () => {
    const dispatch = vi.fn();
    const onRefetchSuccess = vi.fn();
    const locations = [minskLocation, brestLocation];

    render(
      <LocationsDropDown
        locations={locations}
        units={UNITS.metric}
        t={t}
        lang="en"
        dispatch={dispatch}
        onRefetchSuccess={onRefetchSuccess}
      />,
    );

    expect(screen.getAllByTestId('location-item')).toHaveLength(2);
    expect(screen.getByText('Minsk')).toBeInTheDocument();
    expect(screen.getByText('Brest')).toBeInTheDocument();
    expect(LocationItem).toHaveBeenCalledTimes(2);
    expect(LocationItem).toHaveBeenCalledTimes(2);
    expect(vi.mocked(LocationItem).mock.calls[0][0]).toEqual({
      location: minskLocation,
      units: UNITS.metric,
      t,
      lang: 'en',
      dispatch,
      onRefetchSuccess,
    });
    expect(vi.mocked(LocationItem).mock.calls[1][0]).toEqual({
      location: brestLocation,
      units: UNITS.metric,
      t,
      lang: 'en',
      dispatch,
      onRefetchSuccess,
    });
  });

  it('renders no LocationItem when locations list is empty', () => {
    render(
      <LocationsDropDown locations={[]} units={UNITS.metric} t={t} lang="en" dispatch={vi.fn()} />,
    );

    expect(screen.queryAllByTestId('location-item')).toHaveLength(0);
    expect(LocationItem).not.toHaveBeenCalled();
  });

  it('forwards undefined onRefetchSuccess when optional callback is omitted', () => {
    const dispatch = vi.fn();

    render(
      <LocationsDropDown
        locations={[minskLocation]}
        units={UNITS.imperial}
        t={translations.ru}
        lang="ru"
        dispatch={dispatch}
      />,
    );

    expect(vi.mocked(LocationItem).mock.calls[0][0]).toEqual({
      location: minskLocation,
      units: UNITS.imperial,
      t: translations.ru,
      lang: 'ru',
      dispatch,
      onRefetchSuccess: undefined,
    });
  });
});
