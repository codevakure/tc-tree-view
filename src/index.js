import { TCTreeView } from './tc-tree-view.js';

// Register as custom element
if (typeof window !== 'undefined' && window.customElements) {
  if (!customElements.get('tc-tree-view')) {
    customElements.define('tc-tree-view', TCTreeView);
  }
}

// Export for module usage
export { TCTreeView };
export default TCTreeView;
