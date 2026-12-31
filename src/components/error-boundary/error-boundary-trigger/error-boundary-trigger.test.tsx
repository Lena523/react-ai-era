import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { translations } from '@/translations';
import ErrorBoundary from '@components/error-boundary';
import ErrorTrigger from './error-boundary-trigger';

describe('ErrorTrigger', () => {
  it('renders button with localized label', () => {
    render(<ErrorTrigger t={translations.en} />);

    expect(
      screen.getByRole('button', { name: translations.en.testErrorBoundary }),
    ).toBeInTheDocument();
  });

  it('renders Russian label when ru translation is passed', () => {
    render(<ErrorTrigger t={translations.ru} />);

    expect(
      screen.getByRole('button', { name: translations.ru.testErrorBoundary }),
    ).toBeInTheDocument();
  });

  it('triggers ErrorBoundary fallback on click and recovers after reset', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = translations.en;

    try {
      render(
        <ErrorBoundary t={t}>
          <ErrorTrigger t={t} />
        </ErrorBoundary>,
      );

      await user.click(screen.getByRole('button', { name: t.testErrorBoundary }));

      expect(screen.getByText(t.errorBoundaryTitle)).toBeInTheDocument();
      expect(screen.getByText(t.errorBoundaryText)).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: t.tryAgain }));

      expect(screen.getByRole('button', { name: t.testErrorBoundary })).toBeInTheDocument();
    } finally {
      consoleSpy.mockRestore();
    }
  });
});
