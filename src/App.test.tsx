import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { fetchGeoposition } from '@api/api';
import ApiError from '@api/api-errors';
import { UNITS, type CurrentUnits } from '@app-types';
import { translations } from './translations';
import { App } from './App';

vi.mock('@api/api', () => ({
  fetchGeoposition: vi.fn(),
}));

vi.mock('sonner', () => ({
  Toaster: () => null,
  toast: {
    error: vi.fn(),
  },
}));

type FetchGeopositionResult = Awaited<ReturnType<typeof fetchGeoposition>>;

const metricUnits: CurrentUnits = {
  weather_code: 'wmo code',
  temperature_2m: '°C',
  relative_humidity_2m: '%',
  apparent_temperature: '°C',
  wind_speed_10m: 'km/h',
  precipitation: 'mm',
};

const minskResult: FetchGeopositionResult = {
  id: 'minsk-1',
  name: 'Minsk',
  country: 'Belarus',
  latitude: 53.9,
  longitude: 27.56,
  units: UNITS.metric,
  weather: {
    latitude: 53.9,
    longitude: 27.56,
    generationtime_ms: 250,
    current_units: metricUnits,
    current: {
      weather_code: 0,
      temperature_2m: 19,
      relative_humidity_2m: 55,
      apparent_temperature: 18,
      wind_speed_10m: 10,
      precipitation: 0,
    },
  },
};

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: translations.en.title })).toBeInTheDocument();
  });

  it('restores saved language from localStorage on initial render', () => {
    localStorage.setItem('lang', 'ru');

    render(<App />);

    expect(screen.getByRole('heading', { name: translations.ru.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument();
  });

  it('switches language and persists the choice in localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'RU' }));

    expect(screen.getByRole('heading', { name: translations.ru.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument();
    expect(localStorage.getItem('lang')).toBe('ru');
  });

  it('searches weather with selected units and language, clears input, then saves and removes location', async () => {
    const user = userEvent.setup();
    const en = translations.en;
    vi.mocked(fetchGeoposition).mockResolvedValueOnce(minskResult);

    render(<App />);

    const searchInput = screen.getByPlaceholderText(en.searchPlaceholder);
    await user.type(searchInput, 'Minsk');
    await user.click(screen.getByRole('radio', { name: en.imperial }));
    await user.click(screen.getByRole('button', { name: en.search }));

    expect(searchInput).toHaveValue('');
    expect(await screen.findByRole('heading', { level: 2, name: 'Minsk' })).toBeInTheDocument();
    expect(fetchGeoposition).toHaveBeenCalledWith({
      location: 'Minsk',
      units: UNITS.imperial,
      lang: 'en',
    });

    await user.click(screen.getByRole('button', { name: en.save }));
    expect(screen.getByRole('button', { name: en.saved })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Minsk/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '✕' }));
    expect(screen.queryByRole('button', { name: /Minsk/iu })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: en.save })).toBeEnabled();
  });

  it('shows localized error toast when search fails and does not repeat it on language switch', async () => {
    const user = userEvent.setup();
    localStorage.setItem('lang', 'ru');
    vi.mocked(fetchGeoposition).mockRejectedValueOnce(
      new ApiError({
        code: 'NOT_FOUND',
        message: 'Location not found',
        endpoint: 'geocoding',
      }),
    );

    render(<App />);

    await user.type(screen.getByPlaceholderText(translations.ru.searchPlaceholder), 'Unknown');
    await user.click(screen.getByRole('button', { name: translations.ru.search }));

    await vi.waitFor(() => {
      expect(toast.error).toHaveBeenCalledTimes(1);
    });
    expect(toast.error).toHaveBeenCalledWith(translations.ru.errors.NOT_FOUND);

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
