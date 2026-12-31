import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CardItem from './card-item';

describe('CardItem', () => {
  it('displays label, value, and unit', () => {
    render(<CardItem itemText="Humidity" itemValue={65} itemUnit="%" />);

    expect(screen.getByText('Humidity')).toBeInTheDocument();
    expect(screen.getByText('65')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
  });

  it('displays zero value instead of omitting it', () => {
    render(<CardItem itemText="Precipitation" itemValue={0} itemUnit="mm" />);

    expect(screen.getByText('Precipitation')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('mm')).toBeInTheDocument();
  });
});
