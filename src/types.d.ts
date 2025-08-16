export interface TCTreeViewNode {
  id: string;
  name?: string;
  role?: string;
  description?: string;
  icon?: string;
  initials?: string;
  type?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  quadrant?: 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft';
  children?: TCTreeViewNode[];
  customComponent?: (node: TCTreeViewNode) => string;
  [key: string]: any;
}

export interface TCTreeViewConfig {
  nodeSize?: number;
  levelGap?: number;
  siblingGap?: number;
  quadrantGap?: number;
  maxNodesPerQuadrant?: number;
  minZoom?: number;
  maxZoom?: number;
  animationDuration?: number;
}

export interface TCTreeViewPosition {
  x: number;
  y: number;
  node: TCTreeViewNode;
}

export interface TCTreeViewNodeClickEvent extends CustomEvent {
  detail: {
    node: TCTreeViewNode;
    element: Element;
  };
}

export declare class TCTreeView extends HTMLElement {
  constructor();
  
  // Properties
  data: TCTreeViewNode | null;
  config: TCTreeViewConfig;
  zoom: number;
  panX: number;
  panY: number;
  
  // Methods
  setData(data: TCTreeViewNode): void;
  setConfig(config: Partial<TCTreeViewConfig>): void;
  zoomIn(): void;
  zoomOut(): void;
  resetView(): void;
  showPopover(nodeData: TCTreeViewNode, nodeElement: Element): void;
  hidePopover(): void;
  
  // Events
  addEventListener(type: 'nodeclick', listener: (event: TCTreeViewNodeClickEvent) => void): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  
  // Static methods
  static get observedAttributes(): string[];
}

export default TCTreeView;
