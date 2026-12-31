import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UNITS } from '@app-types';
import { translations } from '@/translations';
import SearchBar from './search-bar';

const t = translations.en;

describe('SearchBar', () => {
  it('renders localized input, unit radiogroup, and submit button', () => {
    render(
      <SearchBar
        location="Minsk"
        units={UNITS.metric}
        t={t}
        handleSubmit={vi.fn()}
        updateState={vi.fn()}
      />,
    );

    expect(screen.getByPlaceholderText(t.searchPlaceholder)).toHaveValue('Minsk');
    expect(screen.getByRole('radiogroup', { name: t.unitsAriaLabel })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: t.metric })).toBeChecked();
    expect(screen.getByRole('radio', { name: t.imperial })).not.toBeChecked();
    expect(screen.getByRole('button', { name: t.search })).toBeInTheDocument();
  });

  it('calls updateState when user types a location', async () => {
    const user = userEvent.setup();
    const updateState = vi.fn();

    render(
      <SearchBar
        location=""
        units={UNITS.metric}
        t={t}
        handleSubmit={vi.fn()}
        updateState={updateState}
      />,
    );

    await user.type(screen.getByPlaceholderText(t.searchPlaceholder), 'Pechi');

    expect(updateState).toHaveBeenCalledTimes(5);
    expect(updateState.mock.calls[0][0].target.name).toBe('location');
  });

  it('calls updateState with imperial value when user switches units', async () => {
    const user = userEvent.setup();
    const updateState = vi.fn();

    render(
      <SearchBar
        location="Minsk"
        units={UNITS.metric}
        t={t}
        handleSubmit={vi.fn()}
        updateState={updateState}
      />,
    );

    await user.click(screen.getByRole('radio', { name: t.imperial }));

    expect(updateState).toHaveBeenCalledTimes(1);
    expect(updateState.mock.calls[0][0].target.name).toBe('units');
    expect(updateState.mock.calls[0][0].target.value).toBe('imperial');
  });

  it('submits the form when user clicks the search button', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn((e) => e.preventDefault());

    render(
      <SearchBar
        location="Minsk"
        units={UNITS.metric}
        t={t}
        handleSubmit={handleSubmit}
        updateState={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: t.search }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it('submits the form when user presses Enter inside the input', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn((e) => e.preventDefault());

    render(
      <SearchBar
        location="Minsk"
        units={UNITS.metric}
        t={t}
        handleSubmit={handleSubmit}
        updateState={vi.fn()}
      />,
    );

    const input = screen.getByPlaceholderText(t.searchPlaceholder);
    await user.click(input);
    await user.keyboard('{Enter}');

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it('displays Russian labels when ru translation is passed', () => {
    const ru = translations.ru;

    render(
      <SearchBar
        location=""
        units={UNITS.imperial}
        t={ru}
        handleSubmit={vi.fn()}
        updateState={vi.fn()}
      />,
    );

    expect(screen.getByPlaceholderText(ru.searchPlaceholder)).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: ru.unitsAriaLabel })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: ru.imperial })).toBeChecked();
    expect(screen.getByRole('button', { name: ru.search })).toBeInTheDocument();
  });
});
