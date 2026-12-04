/**
 * Tradutores do navegador (Google Tradutor no Chrome mobile), gerenciadores de
 * senha e extensões trocam os nós de texto que o React criou por outros
 * elementos (ex.: `<font>`). Quando o React tenta remover ou inserir antes de
 * um nó que já não está onde ele espera, o DOM lança `NotFoundError`
 * ("Failed to execute 'removeChild' on 'Node'") e a árvore inteira cai no
 * ErrorBoundary. Este patch ignora essas operações inválidas em vez de quebrar
 * a página. Referência: https://github.com/facebook/react/issues/11538
 */
export function patchDomForExternalMutations() {
  if (typeof Node !== 'function' || !Node.prototype) return;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      if (import.meta.env.DEV) {
        console.warn('removeChild ignorado: o nó não é filho deste elemento', child, this);
      }
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    referenceNode: Node | null,
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (import.meta.env.DEV) {
        console.warn('insertBefore sem referência válida: anexando ao final', referenceNode, this);
      }
      return originalInsertBefore.call(this, newNode, null) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}
