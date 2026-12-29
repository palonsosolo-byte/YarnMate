import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Неизвестная ошибка' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('YarnMate ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 text-center space-y-4 shadow-md">
            <h1 className="font-display text-2xl font-semibold text-ink">
              Что-то пошло не так
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Локальные данные в безопасности. Попробуйте перезагрузить страницу.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-6 rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition-colors cursor-pointer"
            >
              Перезагрузить
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
