import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './ui/Buttons';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Let's Meet UI ErrorBoundary caught error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 24px',
            textAlign: 'center',
            backgroundColor: 'var(--color-canvas)',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-danger-soft)',
              color: 'var(--color-danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}
          >
            <AlertCircle size={32} />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '24px',
              fontWeight: '800',
              color: 'var(--color-text-primary)',
              marginBottom: '8px',
            }}
          >
            Something unexpected occurred
          </h2>

          <p
            style={{
              fontSize: '14px',
              color: 'var(--color-text-secondary)',
              maxWidth: '440px',
              lineHeight: '1.6',
              marginBottom: '28px',
            }}
          >
            We encountered a temporary interface issue. Your account and preferences remain secure.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <SecondaryButton onClick={this.handleReload} icon={RefreshCw} size="md">
              Refresh Page
            </SecondaryButton>
            <PrimaryButton onClick={this.handleGoHome} icon={Home} size="md">
              Return Home
            </PrimaryButton>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
