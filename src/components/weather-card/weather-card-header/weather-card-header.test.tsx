import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WeatherCardHeader from './weather-card-header';

describe('WeatherCardHeader', () => {
  it('displays city heading, country, weather status, and icon', () => {
    render(<WeatherCardHeader city="Minsk" country="Belarus" label="Clear sky" icon="☀️" />);

    expect(screen.getByRole('heading', { level: 2, name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByText('Belarus')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
    expect(screen.getByText('☀️')).toBeInTheDocument();
  });
});
