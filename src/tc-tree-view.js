export class TCTreeView extends HTMLElement {
  constructor() {
    super();
    
    // State
    this.data = null;
    this.collapsed = new Set();
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.draggedNode = null;
    this.nodePositions = new Map(); // Store custom node positions
    this.savedViewport = { zoom: 1, panX: 0, panY: 0 }; // Save viewport state
    this.hoveredNode = null; // Track hovered node for animations
    
    // Configuration
    this.config = {
      nodeSize: 60,
      levelGap: 120,
      siblingGap: 80,
      quadrantGap: 150,
      maxNodesPerQuadrant: 300,
      minZoom: 0.1,
      maxZoom: 3,
      animationDuration: 300,
      includeChildren: false // Flag to include children in emitted data
    };
    
    this.setupEventListeners();
  }
  
  static get observedAttributes() {
    return ['data'];
  }
  
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'data' && newValue) {
      try {
        this.data = JSON.parse(newValue);
        this.render();
      } catch (e) {
        console.error('Invalid JSON data:', e);
      }
    }
  }
  
  connectedCallback() {
    this.render();
  }
  
  setData(data) {
    this.data = data;
    this.collapsed.clear(); // Reset collapsed state
    this.nodePositions.clear(); // Reset custom positions
    this.render();
    // Center and fit on data load
    setTimeout(() => this.centerAndFit(), 100);
  }

  setIncludeChildren(includeChildren) {
    this.config.includeChildren = includeChildren;
  }

  getIncludeChildren() {
    return this.config.includeChildren;
  }
  
  setConfig(config) {
    this.config = { ...this.config, ...config };
    this.render();
  }
  
  render() {
    if (!this.data) {
      this.innerHTML = '<div class="tc-tree-view-loading">No data provided</div>';
      return;
    }

    // Calculate optimal sizing based on tree complexity
    const treeStats = this.calculateTreeStats(this.data);
    this.adaptConfigToTreeSize(treeStats);

    const centerX = 400;
    const centerY = 300;
    
    // Calculate positions for all nodes
    const positions = this.calculatePositions(this.data, centerX, centerY);
    
    this.innerHTML = `
      <div class="tc-tree-view-container">
        <div class="tc-tree-view-controls">
          <button class="tc-tree-view-zoom-in" title="Zoom In">+</button>
          <button class="tc-tree-view-zoom-out" title="Zoom Out">-</button>
          <button class="tc-tree-view-reset" title="Reset View">⌂</button>
        </div>
        <svg class="tc-tree-view-svg" width="100%" height="100%">
          <defs>
            ${this.renderSVGDefinitions()}
          </defs>
          <g class="tc-tree-view-content" transform="translate(${this.panX},${this.panY}) scale(${this.zoom})">
            ${this.renderQuadrantDivisions()}
            <g class="tc-tree-view-connections">
              ${this.renderConnections(positions)}
            </g>
            <g class="tc-tree-view-nodes">
              ${this.renderNodes(positions)}
            </g>
          </g>
        </svg>
      </div>
    `;
    
    this.setupInteractions();
  }

  calculateTreeStats(node, depth = 0) {
    let stats = {
      maxDepth: depth,
      totalNodes: 1,
      maxChildren: node.children ? node.children.length : 0
    };

    if (node.children) {
      node.children.forEach(child => {
        const childStats = this.calculateTreeStats(child, depth + 1);
        stats.maxDepth = Math.max(stats.maxDepth, childStats.maxDepth);
        stats.totalNodes += childStats.totalNodes;
        stats.maxChildren = Math.max(stats.maxChildren, childStats.maxChildren);
      });
    }

    return stats;
  }

  adaptConfigToTreeSize(treeStats) {
    // Adapt node size and spacing based on tree complexity
    if (treeStats.totalNodes > 50) {
      this.config.nodeSize = 40;
      this.config.levelGap = 80;
      this.config.siblingGap = 50;
    } else if (treeStats.totalNodes > 20) {
      this.config.nodeSize = 50;
      this.config.levelGap = 100;
      this.config.siblingGap = 65;
    } else {
      this.config.nodeSize = 60;
      this.config.levelGap = 120;
      this.config.siblingGap = 80;
    }
  }

  renderSVGDefinitions() {
    // Universal colors that work well in both light and dark themes
    const strokeColor = '#6366f1'; // Indigo - visible in both themes
    const arrowColor = '#6366f1';
    
    return `
      <filter id="tc-shadow">
        <feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.3"/>
      </filter>
      
      <marker id="arrowhead" markerWidth="10" markerHeight="7" 
              refX="10" refY="3.5" orient="auto">
        <polygon points="0 0, 10 3.5, 0 7" fill="${arrowColor}" />
      </marker>
    `;
  }

  centerAndFit() {
    // Calculate bounding box of all nodes
    const svg = this.querySelector('.tc-tree-view-svg');
    const content = this.querySelector('.tc-tree-view-content');
    if (!svg || !content) return;

    const bbox = content.getBBox();
    const svgRect = svg.getBoundingClientRect();
    
    // Calculate scale to fit content with padding
    const padding = 50;
    const scaleX = (svgRect.width - padding * 2) / bbox.width;
    const scaleY = (svgRect.height - padding * 2) / bbox.height;
    const scale = Math.min(scaleX, scaleY, 1); // Don't scale up beyond 1
    
    // Calculate center position
    const centerX = svgRect.width / 2 - (bbox.x + bbox.width / 2) * scale;
    const centerY = svgRect.height / 2 - (bbox.y + bbox.height / 2) * scale;
    
    this.zoom = scale;
    this.panX = centerX;
    this.panY = centerY;
    
    // Apply transform
    content.setAttribute('transform', `translate(${this.panX},${this.panY}) scale(${this.zoom})`);
  }

  renderTree() {
    if (!this.data) return '';
    
    const centerX = 400;
    const centerY = 300;
    
    // Calculate positions for all nodes
    const positions = this.calculatePositions(this.data, centerX, centerY);
    
    // Render connections first (so they appear behind nodes)
    const connections = this.renderConnections(positions);
    
    // Render nodes
    const nodes = this.renderNodes(positions);
    
    return connections + nodes;
  }
  
  renderQuadrantDivisions() {
    const centerX = 400;
    const centerY = 300;
    const divisionLength = 150;
    
    return `
      <!-- Horizontal line -->
      <line x1="${centerX - divisionLength}" y1="${centerY}" 
            x2="${centerX + divisionLength}" y2="${centerY}" 
            stroke="#e2e8f0" stroke-width="2" opacity="0.6" />
      
      <!-- Vertical line -->
      <line x1="${centerX}" y1="${centerY - divisionLength}" 
            x2="${centerX}" y2="${centerY + divisionLength}" 
            stroke="#e2e8f0" stroke-width="2" opacity="0.6" />
    `;
  }
  
  calculatePositions(data, centerX, centerY) {
    const positions = new Map();
    
    // Root node at center (unless custom position exists)
    const rootPos = this.nodePositions.get(data.id) || { x: centerX, y: centerY };
    positions.set(data.id, { x: rootPos.x, y: rootPos.y, node: data });
    
    if (!data.children || this.collapsed.has(data.id)) {
      return positions;
    }
    
    // Group children by quadrant
    const quadrants = this.groupByQuadrant(data.children);
    
    // Position nodes in each quadrant relative to root position
    this.positionQuadrant(quadrants.topRight, rootPos.x, rootPos.y, 'topRight', positions);
    this.positionQuadrant(quadrants.topLeft, rootPos.x, rootPos.y, 'topLeft', positions);
    this.positionQuadrant(quadrants.bottomRight, rootPos.x, rootPos.y, 'bottomRight', positions);
    this.positionQuadrant(quadrants.bottomLeft, rootPos.x, rootPos.y, 'bottomLeft', positions);
    
    return positions;
  }
  
  groupByQuadrant(children) {
    const quadrants = {
      topRight: [],
      topLeft: [],
      bottomRight: [],
      bottomLeft: []
    };
    
    children.forEach((child, index) => {
      const quadrant = child.quadrant || this.getDefaultQuadrant(index);
      if (quadrants[quadrant]) {
        quadrants[quadrant].push(child);
      }
    });
    
    return quadrants;
  }
  
  getDefaultQuadrant(index) {
    const quadrants = ['topRight', 'topLeft', 'bottomRight', 'bottomLeft'];
    return quadrants[index % 4];
  }
  
  positionQuadrant(nodes, centerX, centerY, quadrant, positions) {
    if (!nodes.length) return;
    
    const { levelGap, siblingGap } = this.config;
    let startX, startY;
    
    // Position based on quadrant
    switch (quadrant) {
      case 'topRight':
        startX = centerX + levelGap;
        startY = centerY - levelGap;
        break;
      case 'topLeft':
        startX = centerX - levelGap;
        startY = centerY - levelGap;
        break;
      case 'bottomRight':
        startX = centerX + levelGap;
        startY = centerY + levelGap;
        break;
      case 'bottomLeft':
        startX = centerX - levelGap;
        startY = centerY + levelGap;
        break;
      default:
        startX = centerX + levelGap;
        startY = centerY;
    }
    
    // If too many nodes, use compact layout
    if (nodes.length > this.config.maxNodesPerQuadrant) {
      this.positionCompactLayout(nodes, startX, startY, quadrant, positions);
    } else {
      this.positionStandardLayout(nodes, startX, startY, quadrant, positions, siblingGap);
    }
  }
  
  positionStandardLayout(nodes, startX, startY, quadrant, positions, siblingGap) {
    nodes.forEach((node, index) => {
      // Check if node has custom position
      const customPos = this.nodePositions.get(node.id);
      if (customPos) {
        positions.set(node.id, { x: customPos.x, y: customPos.y, node });
      } else {
        const offsetY = (index - (nodes.length - 1) / 2) * siblingGap;
        const x = startX;
        const y = startY + offsetY;
        positions.set(node.id, { x, y, node });
      }
      
      // Position children recursively
      if (node.children && !this.collapsed.has(node.id)) {
        const nodePos = positions.get(node.id);
        this.positionChildren(node, nodePos.x, nodePos.y, quadrant.includes('Right'), quadrant.includes('bottom'), positions);
      }
    });
  }
  
  positionCompactLayout(nodes, startX, startY, quadrant, positions) {
    const cols = Math.ceil(Math.sqrt(nodes.length));
    const rows = Math.ceil(nodes.length / cols);
    const spacing = this.config.nodeSize + 20;
    
    nodes.forEach((node, index) => {
      // Check if node has custom position
      const customPos = this.nodePositions.get(node.id);
      if (customPos) {
        positions.set(node.id, { x: customPos.x, y: customPos.y, node });
      } else {
        const col = index % cols;
        const row = Math.floor(index / cols);
        
        const x = startX + (col - (cols - 1) / 2) * spacing;
        const y = startY + (row - (rows - 1) / 2) * spacing;
        
        positions.set(node.id, { x, y, node });
      }
    });
  }
  
  positionChildren(parentNode, parentX, parentY, isRight, isBottom, positions) {
    if (!parentNode.children || this.collapsed.has(parentNode.id)) return;
    
    const { levelGap, siblingGap } = this.config;
    const childX = parentX + (isRight ? levelGap : -levelGap);
    
    parentNode.children.forEach((child, index) => {
      const customPos = this.nodePositions.get(child.id);
      if (customPos) {
        positions.set(child.id, { x: customPos.x, y: customPos.y, node: child });
      } else {
        const offsetY = (index - (parentNode.children.length - 1) / 2) * siblingGap;
        const childY = parentY + offsetY;
        positions.set(child.id, { x: childX, y: childY, node: child });
      }
      
      // Recursively position grandchildren
      if (child.children && !this.collapsed.has(child.id)) {
        const childPos = positions.get(child.id);
        this.positionChildren(child, childPos.x, childPos.y, isRight, isBottom, positions);
      }
    });
  }
  
  renderConnections(positions) {
    let connections = '';
    
    // Connect root to all first-level children
    const rootPos = positions.get(this.data.id);
    if (rootPos && this.data.children && !this.collapsed.has(this.data.id)) {
      this.data.children.forEach(child => {
        const childPos = positions.get(child.id);
        if (childPos) {
          connections += this.createCurvedConnection(
            rootPos.x, rootPos.y, 
            childPos.x, childPos.y,
            true, // enhanced curve for root connections
            this.data.id // parent ID
          );
        }
      });
    }
    
    // Connect all other parent-child relationships
    positions.forEach(({ x, y, node }) => {
      if (node.children && !this.collapsed.has(node.id) && node.id !== this.data.id) {
        node.children.forEach(child => {
          const childPos = positions.get(child.id);
          if (childPos) {
            connections += this.createCurvedConnection(x, y, childPos.x, childPos.y, false, node.id);
          }
        });
      }
    });
    
    return connections;
  }
  
  createCurvedConnection(x1, y1, x2, y2, enhanced = false, parentId = null) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    
    // Subtle, adaptable colors
    const primaryColor = '#6366f1'; // Indigo for enhanced connections
    const secondaryColor = '#9ca3af'; // Neutral gray for standard connections
    
    const parentAttr = parentId ? `data-parent="${parentId}"` : '';
    
    if (enhanced) {
      // Enhanced curves for root connections
      const cp1x = x1 + dx * 0.3;
      const cp1y = y1;
      const cp2x = x2 - dx * 0.3;
      const cp2y = y2;
      
      const pathD = `M ${x1} ${y1} C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${x2} ${y2}`;
      
      return `
        <path d="${pathD}"
              class="tc-tree-view-connection enhanced"
              ${parentAttr}
              stroke="${primaryColor}" 
              stroke-width="2" 
              stroke-dasharray="0"
              fill="none"
              opacity="0.6"
              style="stroke-dashoffset: 0;">
        </path>
      `;
    } else {
      // Standard curves for other connections
      const cp1x = x1 + dx * 0.4;
      const cp1y = y1 + dy * 0.1;
      const cp2x = x2 - dx * 0.4;
      const cp2y = y2 - dy * 0.1;
      
      const pathD = `M ${x1} ${y1} C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${x2} ${y2}`;
      
      return `
        <path d="${pathD}"
              class="tc-tree-view-connection"
              ${parentAttr}
              stroke="${secondaryColor}" 
              stroke-width="2" 
              stroke-dasharray="0"
              fill="none"
              opacity="0.5"
              style="stroke-dashoffset: 0;">
        </path>
      `;
    }
  }
  
  renderNodes(positions) {
    let nodes = '';
    
    positions.forEach(({ x, y, node }) => {
      const hasChildren = node.children && node.children.length > 0;
      const isCollapsed = this.collapsed.has(node.id);
      const isRoot = node.id === this.data.id;
      const radius = isRoot ? this.config.nodeSize / 1.5 : this.config.nodeSize / 2;
      
      nodes += `
        <g class="tc-tree-view-node ${isRoot ? 'root-node' : ''}" data-node-id="${node.id}" 
           transform="translate(${x}, ${y})">
          
          ${this.renderNodeContent(node, isRoot)}
          
          ${node.role ? `
            <text class="tc-tree-view-node-role" 
                  y="${radius + 28}" 
                  text-anchor="middle"
                  font-size="9"
                  fill="#6b7280">${node.role}</text>
          ` : ''}
          
          ${hasChildren ? `
            <circle class="tc-tree-view-collapse-btn ${isCollapsed ? 'collapsed' : ''}"
                    cx="${radius - 8}" 
                    cy="${-radius + 8}"
                    r="8" 
                    fill="#f3f4f6" 
                    stroke="#9ca3af" 
                    stroke-width="1" />
            <text class="tc-tree-view-collapse-icon"
                  x="${radius - 8}" 
                  y="${-radius + 12}"
                  text-anchor="middle" 
                  font-size="10" 
                  fill="#4b5563">${isCollapsed ? '+' : '−'}</text>
          ` : ''}
        </g>
      `;
    });
    
    return nodes;
  }

  renderNodeContent(node, isRoot = false) {
    const radius = isRoot ? this.config.nodeSize / 1.5 : this.config.nodeSize / 2;
    const fontSize = radius > 25 ? 14 : 12;
    
    // Handle background color - use provided color or universal defaults
    let backgroundColor;
    if (node.backgroundColor) {
      backgroundColor = node.backgroundColor;
    } else {
      // Universal colors that work well in both light and dark themes
      const typeColors = {
        primary: '#3b82f6',   // Blue
        secondary: '#8b5cf6', // Purple
        success: '#10b981',   // Emerald
        warning: '#f59e0b',   // Amber
        error: '#ef4444',     // Red
        default: '#6b7280'    // Gray
      };
      backgroundColor = typeColors[node.type || 'default'];
    }
    
    const initials = node.initials || 
                     (node.name ? node.name.split(' ').map(word => word[0]).join('').toUpperCase() : '?');
    
    return `
      <circle class="tc-tree-view-node-bg" 
              r="${radius}" 
              fill="${backgroundColor}"
              filter="url(#tc-shadow)" />
      <text class="tc-tree-view-node-text" 
            text-anchor="middle" 
            dominant-baseline="central"
            font-size="${fontSize}" 
            fill="white" 
            font-weight="600">
        ${initials}
      </text>
      ${node.name ? `
        <text class="tc-tree-view-node-name" 
              y="${radius + 12}" 
              text-anchor="middle" 
              font-size="${Math.max(10, fontSize - 2)}" 
              fill="#374151"
              font-weight="500">
          ${node.name}
        </text>
      ` : ''}
    `;
  }
  
  setupEventListeners() {
    // Mouse events for pan and zoom
    this.addEventListener('wheel', this.handleWheel.bind(this));
    this.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.addEventListener('mouseleave', this.handleMouseUp.bind(this));
  }
  
  setupInteractions() {
    // Control buttons
    const zoomInBtn = this.querySelector('.tc-tree-view-zoom-in');
    const zoomOutBtn = this.querySelector('.tc-tree-view-zoom-out');
    const resetBtn = this.querySelector('.tc-tree-view-reset');
    
    zoomInBtn?.addEventListener('click', () => this.zoomIn());
    zoomOutBtn?.addEventListener('click', () => this.zoomOut());
    resetBtn?.addEventListener('click', () => this.resetView());
    
    // Node interactions with hover effects
    const nodes = this.querySelectorAll('.tc-tree-view-node');
    nodes.forEach(node => {
      node.addEventListener('click', this.handleNodeClick.bind(this));
      node.addEventListener('mousedown', this.handleNodeMouseDown.bind(this));
      node.addEventListener('mouseenter', this.handleNodeHover.bind(this));
      node.addEventListener('mouseleave', this.handleNodeUnhover.bind(this));
    });
    
    // Collapse button interactions
    const collapseButtons = this.querySelectorAll('.tc-tree-view-collapse-btn');
    collapseButtons.forEach(btn => {
      btn.addEventListener('click', this.handleCollapseClick.bind(this));
    });
    
    // Global mouse events for dragging
    document.addEventListener('mousemove', this.handleGlobalMouseMove.bind(this));
    document.addEventListener('mouseup', this.handleGlobalMouseUp.bind(this));
  }

  
  handleNodeHover(event) {
    const nodeId = event.currentTarget.getAttribute('data-node-id');
    const nodeData = this.findNodeById(this.data, nodeId);
    
    if (nodeData && nodeData.children && nodeData.children.length > 0) {
      this.hoveredNode = nodeId;
      this.highlightConnections(nodeId, true);
    }
  }
  
  handleNodeUnhover(event) {
    if (this.hoveredNode) {
      this.highlightConnections(this.hoveredNode, false);
      this.hoveredNode = null;
    }
  }
  
  highlightConnections(nodeId, highlight) {
    // Find all connections for this parent node
    const connections = this.querySelectorAll(`.tc-tree-view-connection[data-parent="${nodeId}"]`);
    
    connections.forEach(connection => {
      if (highlight) {
        // Start the dashed animation
        const isEnhanced = connection.classList.contains('enhanced');
        const dashArray = isEnhanced ? '8,4' : '6,3';
        const animationName = isEnhanced ? 'dashFlow' : 'dashFlowSmall';
        
        // Apply dashed style and continuous animation
        connection.style.strokeDasharray = dashArray;
        connection.style.opacity = isEnhanced ? '0.9' : '0.8';
        connection.style.animation = `${animationName} 2s linear infinite`;
        
      } else {
        // Stop animation and return to solid line
        connection.style.strokeDasharray = '0';
        connection.style.animation = 'none';
        connection.style.strokeDashoffset = '0';
        
        // Reset opacity to original values
        if (connection.classList.contains('enhanced')) {
          connection.style.opacity = '0.6';
        } else {
          connection.style.opacity = '0.5';
        }
      }
    });
  }
  
  handleNodeClick(event) {
    event.stopPropagation();
    
    // Don't emit if we just finished dragging
    if (this.draggedNode) {
      this.draggedNode = null;
      return;
    }
    
    const nodeId = event.currentTarget.getAttribute('data-node-id');
    const nodeData = this.findNodeById(this.data, nodeId);
    
    if (nodeData) {
      // Prepare data to emit
      let emitData = {
        id: nodeData.id,
        name: nodeData.name,
        role: nodeData.role,
        type: nodeData.type,
        initials: nodeData.initials,
        backgroundColor: nodeData.backgroundColor
      };
      
      // Include children if configured to do so
      if (this.config.includeChildren && nodeData.children) {
        emitData.children = nodeData.children;
      }
      
      // Dispatch custom event with node data
      this.dispatchEvent(new CustomEvent('nodeclick', {
        detail: { 
          node: emitData,
          element: event.currentTarget,
          includesChildren: this.config.includeChildren
        }
      }));
    }
  }
  
  handleNodeMouseDown(event) {
    event.stopPropagation();
    event.preventDefault();
    
    const nodeId = event.currentTarget.getAttribute('data-node-id');
    const svg = this.querySelector('.tc-tree-view-svg');
    const svgRect = svg.getBoundingClientRect();
    
    this.draggedNode = {
      id: nodeId,
      element: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      hasMoved: false
    };
    
    // Add dragging class
    event.currentTarget.classList.add('dragging');
  }
  
  handleGlobalMouseMove(event) {
    if (!this.draggedNode) return;
    
    event.preventDefault();
    
    const deltaX = event.clientX - this.draggedNode.startX;
    const deltaY = event.clientY - this.draggedNode.startY;
    
    // Check if we've moved enough to be considered a drag
    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      this.draggedNode.hasMoved = true;
      
      // Get current transform of the content group
      const content = this.querySelector('.tc-tree-view-content');
      const currentTransform = content.getAttribute('transform') || 'translate(0,0) scale(1)';
      
      // Extract current translate values
      const translateMatch = currentTransform.match(/translate\(([^,]+),([^)]+)\)/);
      const scaleMatch = currentTransform.match(/scale\(([^)]+)\)/);
      
      const currentTranslateX = translateMatch ? parseFloat(translateMatch[1]) : 0;
      const currentTranslateY = translateMatch ? parseFloat(translateMatch[2]) : 0;
      const currentScale = scaleMatch ? parseFloat(scaleMatch[1]) : 1;
      
      // Calculate new position in SVG coordinates
      const scaledDeltaX = deltaX / currentScale;
      const scaledDeltaY = deltaY / currentScale;
      
      // Get current node position
      const nodeTransform = this.draggedNode.element.getAttribute('transform');
      const nodeTranslateMatch = nodeTransform.match(/translate\(([^,]+),([^)]+)\)/);
      
      if (nodeTranslateMatch) {
        const currentX = parseFloat(nodeTranslateMatch[1]);
        const currentY = parseFloat(nodeTranslateMatch[2]);
        
        const newX = currentX + scaledDeltaX;
        const newY = currentY + scaledDeltaY;
        
        // Update node position
        this.draggedNode.element.setAttribute('transform', `translate(${newX}, ${newY})`);
        
        // Store the new position
        this.nodePositions.set(this.draggedNode.id, { x: newX, y: newY });
        
        // Update start position for next delta calculation
        this.draggedNode.startX = event.clientX;
        this.draggedNode.startY = event.clientY;
        
        // Re-render connections
        this.updateConnections();
      }
    }
  }
  
  handleGlobalMouseUp(event) {
    if (!this.draggedNode) return;
    
    // Remove dragging class
    this.draggedNode.element.classList.remove('dragging');
    
    // If we didn't move much, treat it as a click
    if (!this.draggedNode.hasMoved) {
      this.draggedNode = null;
      return;
    }
    
    this.draggedNode = null;
  }
  
  handleCollapseClick(event) {
    event.stopPropagation();
    
    // Save current viewport state
    this.savedViewport = {
      zoom: this.zoom,
      panX: this.panX,
      panY: this.panY
    };
    
    const nodeElement = event.target.closest('.tc-tree-view-node');
    const nodeId = nodeElement.getAttribute('data-node-id');
    
    if (this.collapsed.has(nodeId)) {
      this.collapsed.delete(nodeId);
    } else {
      this.collapsed.add(nodeId);
    }
    
    // Re-render while preserving viewport
    this.render();
    
    // Restore viewport state after rendering
    setTimeout(() => {
      this.zoom = this.savedViewport.zoom;
      this.panX = this.savedViewport.panX;
      this.panY = this.savedViewport.panY;
      this.updateTransform();
    }, 10);
  }
  
  findNodeById(node, id) {
    if (node.id === id) return node;
    
    if (node.children) {
      for (const child of node.children) {
        const found = this.findNodeById(child, id);
        if (found) return found;
      }
    }
    
    return null;
  }
  
  // Zoom and Pan functionality
  handleWheel(event) {
    event.preventDefault();
    const delta = event.deltaY > 0 ? 0.9 : 1.1;
    this.setZoom(this.zoom * delta, event.clientX, event.clientY);
  }
  
  handleMouseDown(event) {
    if (event.target.closest('.tc-tree-view-node') || 
        event.target.closest('.tc-tree-view-controls')) return;
    
    this.isDragging = true;
    this.lastMouseX = event.clientX;
    this.lastMouseY = event.clientY;
    event.preventDefault();
  }
  
  handleMouseMove(event) {
    if (!this.isDragging) return;
    
    const deltaX = event.clientX - this.lastMouseX;
    const deltaY = event.clientY - this.lastMouseY;
    
    this.panX += deltaX;
    this.panY += deltaY;
    
    this.updateTransform();
    
    this.lastMouseX = event.clientX;
    this.lastMouseY = event.clientY;
  }
  
  handleMouseUp() {
    this.isDragging = false;
  }
  
  setZoom(newZoom, clientX, clientY) {
    const { minZoom, maxZoom } = this.config;
    newZoom = Math.max(minZoom, Math.min(maxZoom, newZoom));
    
    if (clientX !== undefined && clientY !== undefined) {
      const rect = this.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      
      // Adjust pan to zoom towards mouse position
      const factor = newZoom / this.zoom - 1;
      this.panX -= (x - this.panX) * factor;
      this.panY -= (y - this.panY) * factor;
    }
    
    this.zoom = newZoom;
    this.updateTransform();
  }
  
  zoomIn() {
    this.setZoom(this.zoom * 1.2);
  }
  
  zoomOut() {
    this.setZoom(this.zoom * 0.8);
  }
  
  resetView() {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.updateTransform();
  }
  
  updateTransform() {
    const content = this.querySelector('.tc-tree-view-content');
    if (content) {
      content.setAttribute('transform', 
        `translate(${this.panX}, ${this.panY}) scale(${this.zoom})`);
    }
  }
  
  updateConnections() {
    // Get current node positions from DOM
    const currentPositions = new Map();
    const nodes = this.querySelectorAll('.tc-tree-view-node');
    
    nodes.forEach(nodeElement => {
      const nodeId = nodeElement.getAttribute('data-node-id');
      const transform = nodeElement.getAttribute('transform');
      const translateMatch = transform.match(/translate\(([^,]+),([^)]+)\)/);
      
      if (translateMatch) {
        const x = parseFloat(translateMatch[1]);
        const y = parseFloat(translateMatch[2]);
        const nodeData = this.findNodeById(this.data, nodeId);
        currentPositions.set(nodeId, { x, y, node: nodeData });
      }
    });
    
    // Re-render only the connections
    const connectionsContainer = this.querySelector('.tc-tree-view-connections');
    if (connectionsContainer) {
      connectionsContainer.innerHTML = this.renderConnections(currentPositions);
    }
  }
  
  updateTheme(theme) {
    this.className = `tc-tree-view tc-tree-view-theme-${theme}`;
  }
}
