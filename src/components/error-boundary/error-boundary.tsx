import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Translation } from '@/translations';
import styles from './error-boundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  t: Translation;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught:', error);
    console.error('Component Stack:', errorInfo.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      const { t } = this.props;
      return (
        <div className={styles.fallback}>
          <h3>{t.errorBoundaryTitle}</h3>
          <p>{t.errorBoundaryText}</p>
          <button className={styles.resetButton} type="button" onClick={this.handleReset}>
            {t.tryAgain}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
