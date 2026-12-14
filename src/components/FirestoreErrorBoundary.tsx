import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let display = error.message || 'An unexpected community service error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed && parsed.error) {
        display = `Community permission or sync notice (${parsed.operationType ?? 'read'}): ${parsed.error}`;
      }
    } catch {
      // Keep plain error message
    }
    return { hasError: true, message: display };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          id="community-posts"
          className="py-16 lg:py-24 border-t border-[#E4DFD5] bg-[#FAF8F4]"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="border border-[#E4DFD5] bg-white p-8">
              <p className="text-xs uppercase tracking-widest text-[#9A3412] font-medium">
                Community Notice
              </p>
              <h2 className="mt-2 text-2xl font-serif font-semibold text-[#1C1917]">
                Unable to load community posts right now
              </h2>
              <p className="mt-2 text-sm text-[#57534E]">{this.state.message}</p>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="mt-5 px-4 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                Reload Community Section
              </button>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
