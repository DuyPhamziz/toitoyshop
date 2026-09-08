import React from 'react';
import { AlertCircle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log locally in development
    console.error('Error Boundary caught:', error, errorInfo);

    // Report to server in production for monitoring
    if (import.meta.env.PROD) {
      const reportPayload = {
        message: error?.message || String(error),
        stack: error?.stack || '',
        componentStack: errorInfo?.componentStack || '',
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      };

      fetch('/api/errors/client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportPayload),
      }).catch(() => {
        // Silently fail — error reporting must never break the app
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-rose-900/40 bg-zinc-950 text-white shadow-2xl">
            <div className="flex items-start gap-4 border-b border-rose-900/40 px-6 py-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20">
                <AlertCircle className="h-6 w-6 text-rose-400" />
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold">Có lỗi xảy ra</h1>
                <p className="mt-1 text-sm text-zinc-300">
                  Ứng dụng gặp sự cố. Vui lòng tải lại trang hoặc quay về trang chủ.
                </p>
              </div>
            </div>

            <div className="px-6 py-5">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => window.location.reload()}
                  className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition"
                >
                  Tải lại trang
                </button>
                <button
                  onClick={() => window.location.href = "/"}
                  className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-rose-700 hover:text-white transition"
                >
                  Về trang chủ
                </button>
              </div>

              <details className="mt-5 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-zinc-200">
                  Chi tiết lỗi
                </summary>
                <pre className="mt-3 max-h-40 overflow-auto rounded bg-black/60 p-3 text-xs text-rose-300">
                  {this.state.error?.toString()}
                </pre>
              </details>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
