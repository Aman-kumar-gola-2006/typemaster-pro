import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[TypeMaster Error]', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ background: '#08090D' }}
        >
          <div
            className="max-w-md w-full rounded-[24px] p-8 text-center space-y-6"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
              style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)' }}
            >
              <AlertTriangle className="w-8 h-8" style={{ color: '#F43F5E' }} />
            </div>

            <div>
              <h1
                className="text-xl font-bold mb-2"
                style={{ color: '#F0F2FF', fontFamily: 'var(--font-display)' }}
              >
                Something went wrong
              </h1>
              <p className="text-sm" style={{ color: '#8892AA' }}>
                TypeMaster ran into an unexpected error. Your typing history and settings are safely stored in your browser.
              </p>
            </div>

            {this.state.error && (
              <div
                className="rounded-xl p-3 text-left"
                style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <code className="text-xs" style={{ color: '#F43F5E', fontFamily: 'var(--font-mono)' }}>
                  {this.state.error.message}
                </code>
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
