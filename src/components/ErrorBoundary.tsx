import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4EFE6] text-[#171717] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#171717]/10 p-8 text-center">
            <h1 className="font-display text-3xl font-semibold text-[#171717] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#171717]/70 mb-6">
              We encountered an issue loading this view. Please reload the page to continue browsing E.K PERFUMES.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#171717] text-white text-sm font-medium hover:bg-[#171717]/90 transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
