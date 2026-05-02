import React from 'react';

type State = { hasError: boolean; error?: Error | null; info?: string };

export default class ErrorBoundary extends React.Component<React.PropsWithChildren<Record<string, unknown>>, State> {
  constructor(props: React.PropsWithChildren<Record<string, unknown>>) {
    super(props);
    this.state = { hasError: false, error: null, info: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.setState({ hasError: true, error, info: info.componentStack });
    // Also log to console for devtools
    console.error('Captured by ErrorBoundary:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children as React.ReactElement;

    return (
      <div style={{ padding: 24 }}>
        <div style={{ border: '1px solid #f87171', background: '#fff1f0', padding: 20, borderRadius: 8 }}>
          <h2 style={{ color: '#b91c1c', margin: 0 }}>Runtime Error</h2>
          <p style={{ color: '#991b1b' }}>{this.state.error?.message}</p>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#7f1d1d' }}>{this.state.info}</pre>
          <div style={{ marginTop: 12 }}>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(`${this.state.error?.message}\n\n${this.state.info}`).catch(() => {});
              }}
              style={{ padding: '8px 12px', background: '#b91c1c', color: 'white', borderRadius: 6, border: 'none' }}
            >
              Copy Error
            </button>
          </div>
        </div>
      </div>
    );
  }
}
