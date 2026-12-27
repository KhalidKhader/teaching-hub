// Keeps a crash in one view from blanking the whole app during a lecture.
import { Component, type ReactNode } from "react";

interface Props {
  resetKey: string; // changing it (e.g. on navigation) clears the error
  children: ReactNode;
}

export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <h1 className="text-2xl font-bold">This view stopped working</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Your saved progress and code are safe. Reload the page, or open another section.</p>
        <p className="mt-3 font-mono text-xs text-slate-500">{this.state.error.message}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500">
          Reload
        </button>
      </div>
    );
  }
}
