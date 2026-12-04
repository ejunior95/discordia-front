import { Component, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { isStaleChunkError, reloadOnceForStaleChunk } from '@/utils/staleChunkReload';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  /** Quando muda (ex.: a rota), o erro é descartado e os filhos renderizam de novo. */
  resetKey?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
    if (isStaleChunkError(error)) reloadOnceForStaleChunk();
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div
        role="alert"
        className="min-h-[60dvh] flex flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          Algo deu errado
        </h1>
        <p className="text-muted-foreground max-w-md">
          Ocorreu um erro inesperado nesta página. Tente novamente ou recarregue.
        </p>
        {this.state.error && (
          <details className="max-w-xl w-full text-left text-xs text-muted-foreground">
            <summary className="cursor-pointer text-center">Detalhes técnicos</summary>
            <pre className="mt-2 bg-muted p-3 rounded overflow-auto whitespace-pre-wrap break-words">
              {this.state.error.name}: {this.state.error.message}
            </pre>
          </details>
        )}
        <div className="flex gap-3">
          <Button onClick={this.handleReset} variant="outline" className="gap-2 cursor-pointer">
            <RotateCcw className="h-4 w-4" /> Tentar novamente
          </Button>
          <Button onClick={this.handleReload} className="cursor-pointer">
            Recarregar página
          </Button>
        </div>
      </div>
    );
  }
}

/** ErrorBoundary das rotas: trocar de página limpa o erro da página anterior. */
export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}
