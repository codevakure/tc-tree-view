# TC Tree Chart Library

A professional, interactive tree visualization component for web applications. Built with vanilla JavaScript and designed for enterprise-grade applications with comprehensive framework support.

## Features

- **Quadrant-based Layout**: Organized node positioning across four quadrants
- **Interactive Zoom & Pan**: Smooth viewport navigation with configurable limits
- **Node Collapse/Expand**: Hierarchical data exploration
- **Animated Connections**: Dynamic hover effects with flowing animations
- **Responsive Design**: Adapts to different screen sizes and devices
- **Framework Agnostic**: Works with Angular, React, Vue, and vanilla JavaScript
- **TypeScript Support**: Full type definitions included
- **Event System**: Comprehensive event handling for node interactions
- **Configurable**: Extensive customization options
- **Theme Agnostic**: Universal color system that works in any theme

## Installation

### NPM
```bash
npm install tc-tree-view
```

### CDN
```html
<link rel="stylesheet" href="https://unpkg.com/tc-tree-view/dist/tc-tree-view.css">
<script src="https://unpkg.com/tc-tree-view/dist/tc-tree-view.js"></script>
```

## Quick Start

### Vanilla JavaScript / HTML

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="tc-tree-view.css">
</head>
<body>
    <tc-tree-view id="treeChart"></tc-tree-view>
    
    <script src="tc-tree-view.js"></script>
    <script>
        const treeView = document.getElementById('treeChart');
        
        // Configure data emission
        treeView.setIncludeChildren(true); // Include children in emitted data
        
        // Listen for node clicks
        treeView.addEventListener('nodeclick', (event) => {
            console.log('Node clicked:', event.detail);
        });
        
        // Set tree data
        treeView.setData({
            id: 'ceo',
            name: 'John Smith',
            role: 'CEO',
            type: 'primary',
            children: [
                {
                    id: 'cto',
                    name: 'Jane Doe',
                    role: 'CTO',
                    type: 'secondary',
                    children: []
                }
            ]
        });
    </script>
</body>
</html>
```

### React Integration

```jsx
import React, { useRef, useEffect } from 'react';
import 'tc-tree-view/dist/tc-tree-view.css';
import 'tc-tree-view';

const TreeChart = ({ data, includeChildren = false, onNodeClick }) => {
    const treeRef = useRef(null);
    
    useEffect(() => {
        const treeView = treeRef.current;
        if (treeView && data) {
            treeView.setIncludeChildren(includeChildren);
            treeView.setData(data);
        }
    }, [data, includeChildren]);
    
    useEffect(() => {
        const treeView = treeRef.current;
        const handleNodeClick = (event) => {
            if (onNodeClick) {
                onNodeClick(event.detail);
            }
        };
        
        if (treeView) {
            treeView.addEventListener('nodeclick', handleNodeClick);
            return () => treeView.removeEventListener('nodeclick', handleNodeClick);
        }
    }, [onNodeClick]);
    
    return <tc-tree-view ref={treeRef}></tc-tree-view>;
};

// Usage
const App = () => {
    const handleNodeClick = (detail) => {
        console.log('Node clicked:', detail.node);
        console.log('Includes children:', detail.includesChildren);
    };
    
    const orgData = {
        id: 'root',
        name: 'Organization',
        role: 'Root',
        children: [/* ... */]
    };
    
    return (
        <TreeChart 
            data={orgData}
            includeChildren={true}
            onNodeClick={handleNodeClick}
        />
    );
};
```

### Angular Integration

```typescript
// tree-chart.component.ts
import { Component, ElementRef, Input, Output, EventEmitter, ViewChild, AfterViewInit } from '@angular/core';
import 'tc-tree-view';

interface NodeClickDetail {
    node: any;
    element: HTMLElement;
    includesChildren: boolean;
}

@Component({
    selector: 'app-tree-chart',
    template: '<tc-tree-view #treeView></tc-tree-view>'
})
export class TreeChartComponent implements AfterViewInit {
    @ViewChild('treeView', { static: true }) treeView!: ElementRef;
    @Input() data: any;
    @Input() includeChildren: boolean = false;
    @Output() nodeClick = new EventEmitter<NodeClickDetail>();
    
    ngAfterViewInit() {
        const tree = this.treeView.nativeElement;
        
        tree.addEventListener('nodeclick', (event: CustomEvent) => {
            this.nodeClick.emit(event.detail);
        });
    }
    
    ngOnChanges() {
        if (this.treeView) {
            const tree = this.treeView.nativeElement;
            tree.setIncludeChildren(this.includeChildren);
            if (this.data) {
                tree.setData(this.data);
            }
        }
    }
}
```

```html
<!-- tree-chart.component.html -->
<app-tree-chart 
    [data]="organizationData"
    [includeChildren]="true"
    (nodeClick)="onNodeClick($event)">
</app-tree-chart>
```

### Vue.js Integration

```vue
<template>
    <tc-tree-view 
        ref="treeView"
        @nodeclick="handleNodeClick">
    </tc-tree-view>
</template>

<script>
import 'tc-tree-view/dist/tc-tree-view.css';
import 'tc-tree-view';

export default {
    name: 'TreeChart',
    props: {
        data: Object,
        includeChildren: {
            type: Boolean,
            default: false
        }
    },
    mounted() {
        this.updateTreeView();
    },
    watch: {
        data: 'updateTreeView',
        includeChildren: 'updateTreeView'
    },
    methods: {
        updateTreeView() {
            const treeView = this.$refs.treeView;
            if (treeView && this.data) {
                treeView.setIncludeChildren(this.includeChildren);
                treeView.setData(this.data);
            }
        },
        handleNodeClick(event) {
            this.$emit('node-click', event.detail);
        }
    }
};
</script>
```

## API Reference

### Methods

#### `setData(data: TreeNode)`
Sets the tree data and renders the visualization.

```javascript
treeView.setData({
    id: 'root',
    name: 'Root Node',
    role: 'Administrator',
    type: 'primary',
    children: [/* child nodes */]
});
```

#### `setIncludeChildren(include: boolean)`
Configures whether child nodes are included in emitted click events.

```javascript
treeView.setIncludeChildren(true); // Include children in click events
```

#### `getIncludeChildren(): boolean`
Returns the current includeChildren configuration.

```javascript
const includesChildren = treeView.getIncludeChildren();
```

#### Navigation Methods

```javascript
treeView.zoomIn();        // Zoom in
treeView.zoomOut();       // Zoom out
treeView.resetView();     // Reset zoom and pan to default
treeView.centerAndFit();  // Center and fit all nodes in view
```

### Events

#### `nodeclick`
Fired when a node is clicked. Emits detailed node information.

```javascript
treeView.addEventListener('nodeclick', (event) => {
    const { node, element, includesChildren } = event.detail;
    
    console.log('Clicked node:', node);
    console.log('DOM element:', element);
    console.log('Includes children:', includesChildren);
});
```

**Event Detail Properties:**
- `node`: Node data object (includes children if configured)
- `element`: The clicked DOM element
- `includesChildren`: Boolean indicating if children are included

### Data Structure

#### TreeNode Interface

```typescript
interface TreeNode {
    id: string;                    // Unique identifier
    name: string;                  // Display name
    role?: string;                 // Node role/title
    type?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'default';
    initials?: string;             // Custom initials (auto-generated if not provided)
    backgroundColor?: string;      // Custom background color
    children?: TreeNode[];         // Child nodes
}
```

#### Node Types and Colors

```javascript
const nodeTypes = {
    primary: '#3b82f6',     // Blue
    secondary: '#8b5cf6',   // Purple  
    success: '#10b981',     // Emerald
    warning: '#f59e0b',     // Amber
    error: '#ef4444',       // Red
    default: '#6b7280'      // Gray
};
```

### Configuration Options

Access configuration through the component's `config` property:

```javascript
treeView.config = {
    nodeSize: 60,                    // Node radius in pixels
    levelGap: 120,                   // Vertical gap between levels
    siblingGap: 80,                  // Horizontal gap between siblings
    quadrantGap: 150,                // Gap between quadrants
    maxNodesPerQuadrant: 300,        // Maximum nodes per quadrant
    minZoom: 0.1,                    // Minimum zoom level
    maxZoom: 3,                      // Maximum zoom level
    animationDuration: 300,          // Animation duration in ms
    includeChildren: false           // Include children in click events
};
```

## Advanced Usage

### Custom Node Colors

```javascript
const data = {
    id: 'custom',
    name: 'Custom Node',
    backgroundColor: '#ff6b6b',  // Custom red color
    children: []
};
```

### Handling Large Datasets

```javascript
// For large datasets, consider pagination or lazy loading
const treeView = document.getElementById('treeChart');

// Configure for performance
treeView.config.maxNodesPerQuadrant = 50;
treeView.config.animationDuration = 150;

// Load data incrementally
function loadNodeData(nodeId) {
    // Fetch and update specific node data
    // Useful for lazy loading large organizational charts
}
```

### Custom Styling

```css
/* Override default styles */
tc-tree-view {
    --tc-tree-view-background: #f8fafc;
    --tc-tree-view-border-color: #e2e8f0;
}

/* Custom node hover effects */
.tc-tree-view-node:hover {
    transform: scale(1.05);
    transition: transform 0.2s ease;
}

/* Custom connection styles */
.tc-tree-view-connection {
    stroke-dasharray: 2,2;
}
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Performance Considerations

- **Large Datasets**: For trees with 500+ nodes, consider implementing lazy loading
- **Mobile Devices**: Touch events are fully supported for pan and zoom
- **Memory Usage**: Automatically cleans up event listeners and DOM elements
- **Rendering**: Uses SVG for crisp graphics at any zoom level

## TypeScript Support

Full TypeScript definitions are included:

```typescript
import { TCTreeView } from 'tc-tree-view';

const treeView: TCTreeView = document.createElement('tc-tree-view');
```

## Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

---

**TC Tree Chart Library** - Professional tree visualization for enterprise applications.
