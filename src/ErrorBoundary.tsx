import React, { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  declare props: Props;
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught application error:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      if (window.localStorage) window.localStorage.clear();
      if (window.sessionStorage) window.sessionStorage.clear();
    } catch {
      // Ignore
    }
    window.location.href = window.location.origin;
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0E2E] text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#161B46] border border-white/10 rounded-2xl p-6 text-center shadow-2xl">
            <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/20">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <h2 className="text-xl font-bold mb-2">Display or Network Issue</h2>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              We encountered a temporary display issue. Please reload the page to continue seamlessly.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReload}
                className="w-full bg-[#7B2FFF] hover:bg-[#6824e0] active:scale-95 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all text-sm"
              >
                Reload Page
              </button>

              <button
                onClick={this.handleResetAndReload}
                className="w-full bg-white/10 hover:bg-white/20 active:scale-95 text-slate-300 font-semibold py-2.5 px-4 rounded-xl border border-white/10 transition-all text-xs"
              >
                Clear Cache & Restart
              </button>
            </div>

            {this.state.error?.message && (
              <details className="mt-4 text-left text-[10px] text-slate-400 bg-black/30 p-2 rounded border border-white/5 overflow-auto max-h-24">
                <summary className="cursor-pointer font-mono font-medium">Technical Details</summary>
                <p className="mt-1 font-mono break-all">{this.state.error.message}</p>
              </details>
            )}
          </div>
        </div>
      );
    }

    return (this.props as any).children;
  }
}
