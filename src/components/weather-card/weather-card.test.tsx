import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { WeatherCardData } from '@app-types';
import { changeCardFormat } from '@utils';
import { translations } from '@/translations';
import WeatherCard from './weather-card';

const sampleCard: WeatherCardData = {
  id: 'minsk-1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  country: 'Belarus',
  city: 'Minsk',
  weatherCode: 0,
  temperature: 18.6,
  apparentTemperature: 16.2,
  precipitation: 0,
  windSpeed: 12,
  humidity: 65,
  fetchedAt: 1700000000000,
  units: {
    weather_code: 'wmo code',
    temperature_2m: '°C',
    relative_humidity_2m: '%',
    apparent_temperature: '°C',
    wind_speed_10m: 'km/h',
    precipitation: 'mm',
  },
};

describe('WeatherCard', () => {
  it('renders nothing when data is null', () => {
    const { container } = render(
      <WeatherCard data={null} isSaved={false} t={translations.en} dispatch={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('displays city, weather description, rounded temperatures, and details', () => {
    const t = translations.en;

    render(<WeatherCard data={sampleCard} isSaved={false} t={t} dispatch={vi.fn()} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByText('Belarus')).toBeInTheDocument();
    expect(screen.getByText(t.weatherLabels[0])).toBeInTheDocument();
    expect(screen.getByText('19°C')).toBeInTheDocument();
    expect(screen.getByText(`${t.feelsLike} 16°C`)).toBeInTheDocument();

    expect(screen.getByText(t.wind)).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText(t.humidity)).toBeInTheDocument();
    expect(screen.getByText('65')).toBeInTheDocument();
    expect(screen.getByText(t.precipitation)).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('displays Russian labels and translated unit symbols', () => {
    const ru = translations.ru;

    render(<WeatherCard data={sampleCard} isSaved={false} t={ru} dispatch={vi.fn()} />);

    expect(screen.getByText(ru.weatherLabels[0])).toBeInTheDocument();
    expect(screen.getByText(`${ru.feelsLike} 16°C`)).toBeInTheDocument();
    expect(screen.getByText(ru.unitSymbols['km/h'])).toBeInTheDocument();
    expect(screen.getByText(ru.unitSymbols.mm)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: ru.save })).toBeEnabled();
  });

  it('dispatches add action with formatted location when user clicks save', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();
    const t = translations.en;

    render(<WeatherCard data={sampleCard} isSaved={false} t={t} dispatch={dispatch} />);

    await user.click(screen.getByRole('button', { name: t.save }));

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({
      type: 'add',
      payload: changeCardFormat(sampleCard),
    });
  });

  it('disables the button and shows saved label when location is already saved', () => {
    const dispatch = vi.fn();
    const t = translations.en;

    render(<WeatherCard data={sampleCard} isSaved t={t} dispatch={dispatch} />);

    const button = screen.getByRole('button', { name: t.saved });
    expect(button).toBeDisabled();
    expect(dispatch).not.toHaveBeenCalled();
  });
});
