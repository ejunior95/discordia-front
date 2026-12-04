const RELOAD_KEY = 'discordia-stale-chunk-reload-at';
const RELOAD_COOLDOWN_MS = 30_000;

const STALE_CHUNK_PATTERN =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|is not a valid JavaScript MIME type/i;

/** Erro de import dinâmico: o chunk pedido não existe mais (deploy novo) ou a rede caiu. */
export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return STALE_CHUNK_PATTERN.test(message);
}

/**
 * Recarrega a página uma vez para buscar o `index.html` do deploy atual.
 * O cooldown evita loop de reload quando o problema é a rede, não o deploy.
 * Retorna `true` se o reload foi disparado.
 */
export function reloadOnceForStaleChunk(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
