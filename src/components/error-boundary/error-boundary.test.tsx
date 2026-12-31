import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { translations } from '@/translations';
import ErrorBoundary from './error-boundary';

function ProblemChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Boom');
  }
  return <p>Healthy content</p>;
}

describe('ErrorBoundary', () => {
  let consoleSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary t={translations.en}>
        <ProblemChild shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Healthy content')).toBeInTheDocument();
  });

  it('shows localized fallback UI when a child throws', () => {
    const t = translations.en;

    render(
      <ErrorBoundary t={t}>
        <ProblemChild shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: t.errorBoundaryTitle })).toBeInTheDocument();
    expect(screen.getByText(t.errorBoundaryText)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.tryAgain })).toBeInTheDocument();
    expect(screen.queryByText('Healthy content')).not.toBeInTheDocument();
  });

  it('shows Russian fallback UI when ru translation is passed', () => {
    const t = translations.ru;

    render(
      <ErrorBoundary t={t}>
        <ProblemChild shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: t.errorBoundaryTitle })).toBeInTheDocument();
    expect(screen.getByText(t.errorBoundaryText)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.tryAgain })).toBeInTheDocument();
  });

  it('recovers and renders children again when user clicks try again', async () => {
    const user = userEvent.setup();
    const t = translations.en;

    const { rerender } = render(
      <ErrorBoundary t={t}>
        <ProblemChild shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: t.errorBoundaryTitle })).toBeInTheDocument();

    rerender(
      <ErrorBoundary t={t}>
        <ProblemChild shouldThrow={false} />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: t.tryAgain }));

    expect(screen.getByText('Healthy content')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: t.errorBoundaryTitle })).not.toBeInTheDocument();
  });
});
