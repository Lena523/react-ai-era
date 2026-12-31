import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import LanguageSwitcher from './language-switcher';

describe('LanguageSwitcher', () => {
  it('shows RU when current language is en', () => {
    render(<LanguageSwitcher lang="en" toggleLang={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'RU' })).toBeInTheDocument();
  });

  it('shows EN when current language is ru', () => {
    render(<LanguageSwitcher lang="ru" toggleLang={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument();
  });

  it('calls toggleLang when user clicks the button', async () => {
    const user = userEvent.setup();
    const toggleLang = vi.fn();

    render(<LanguageSwitcher lang="en" toggleLang={toggleLang} />);

    await user.click(screen.getByRole('button', { name: 'RU' }));

    expect(toggleLang).toHaveBeenCalledTimes(1);
  });
});
