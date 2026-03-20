# AI Knowledge Graph Planner - Project Documentation

## 📋 Project Overview

**Description**: AI-powered knowledge graph planner using React Flow with mixed input/output handle system  
**Framework**: Next.js 16.1.4 with TypeScript  
**Package Manager**: **pnpm** (use for all operations)  
**UI Library**: React Flow + shadcn/ui + Tailwind CSS  
**State Management**: Zustand  

---

## 🚀 Development Commands

### Package Management
```bash
# Install dependencies
pnpm install

# Add new package
pnpm add [package-name]

# Add dev dependency
pnpm add -D [package-name]

# Remove package
pnpm remove [package-name]
```

### Build & Development
```bash
# Build project (ALWAYS use for verification)
pnpm run build

# Development server (avoid unless specifically needed)
pnpm run dev

# Other scripts
pnpm run lint
pnpm run type-check
```

---

## 🎯 Core Features Implemented

### ✅ Mixed Handle System
- **Any handle on any side** can be input or output
- **Progressive handle visibility**: 1 → 2 → 3 handles appear as connections are made
- **Handle ordering**: Must connect in sequence (0 → 1 → 2) within each side
- **ConnectionMode.Loose**: Allows bidirectional connections between any handles
- **Max 3 handles per side** with mixed input/output functionality

### ✅ Node System
- **Custom nodes** with dynamic content (text, markdown, arrays)
- **Color theming** from predefined palette (amber, rose, teal, etc.)
- **Dynamic handle positioning** based on node height
- **Progressive handle appearance** based on connections

### ✅ Edge System
- **Smoothstep edges** with rounded corners and arrow markers
- **Theme-aware colors** with enhanced visibility
- **Connection validation** with handle order enforcement
- **Mixed directional connections** supported

---

## 🏗️ Architecture

### Key Files Structure

#### Components
```
components/
├── CustomNode.tsx          # Main node component with mixed handle system
├── FlowCanvas.tsx          # React Flow canvas with validation logic  
├── NodeCreateDialog.tsx    # Node creation interface
├── ChatPanel.tsx           # AI chat integration
└── dock/                   # UI dock components
    ├── DockWrapper.tsx
    └── SimpleDock.tsx
```

#### Stores & State
```
stores/
└── useCanvasStore.ts       # Zustand store for nodes/edges/selection state
```

#### Styling
```
app/
└── globals.css             # Handle styling, edge theming, React Flow overrides
```

#### Configuration
```
lib/
└── nodePalette.ts          # Color palette definitions for nodes
```

---

## 🔧 Technical Implementation Details

### Handle System

#### Handle ID Format
- **Simplified format**: `left-0`, `left-1`, `right-0`, `right-1`, etc.
- **No suffixes**: Removed `-input`/`-output` suffixes for simplicity
- **ConnectionMode.Loose**: Enables bidirectional handle connections

#### Handle Rendering Strategy
```typescript
// Always render all 3 handles per side (0,1,2) to avoid React Flow timing issues
const getVisibleHandles = () => {
  return {
    left: ['left-0', 'left-1', 'left-2'],
    right: ['right-0', 'right-1', 'right-2'],
  }
}

// Use CSS visibility for progressive appearance
const isVisible = index < handleVisibility.left
style={{
  opacity: isVisible ? 1 : 0,
  pointerEvents: isVisible ? 'auto' : 'none',
}}
```

#### Progressive Visibility Logic
- **Connected handles + 1 available** (max 3 total per side)
- **Independent sides**: Left and right handle counts work separately  
- **Handle ordering**: Must use handles in sequence within each side

### React Flow Configuration
```typescript
// FlowCanvas.tsx - Key props
connectionMode={ConnectionMode.Loose}  // Enables mixed connections
isValidConnection={isValidConnection}  // Enforces handle ordering
```

### Validation Rules
1. **One connection per handle**: Each handle can only have one connection
2. **Sequential ordering**: Must connect handle 0 before 1, handle 1 before 2
3. **Side independence**: Left and right sides counted separately
4. **No duplicate restrictions**: Multiple connections between same nodes allowed on different handles

---

## 🎨 Styling Guidelines

### Handle Styling (globals.css)
```css
.react-flow__handle-left, .react-flow__handle-right {
  width: 3px !important;
  height: 8px !important;
  border-radius: 0 !important;
}
```

### Edge Styling
```css
.react-flow__edge-path {
  stroke: hsl(var(--foreground) / 0.6) !important;
  stroke-width: 2px;
  opacity: 0.8;
}
```

### Node Colors
- **Available colors**: amber, rose, teal, blue, green, purple, gray
- **Color tokens**: Defined in `lib/nodePalette.ts`
- **Theme aware**: Colors adapt to light/dark mode

---

## 🐛 Known Issues & Solutions

### ✅ FIXED: Handle Timing Issue
**Problem**: Edges created but not visible, React Flow "Couldn't create edge" errors  
**Solution**: Pre-render all handles, use CSS visibility instead of conditional rendering

### ✅ FIXED: Handle Overlap
**Problem**: Dual source+target handles at same position caused conflicts  
**Solution**: Single bidirectional handles with ConnectionMode.Loose

### ✅ FIXED: Hover Movement
**Problem**: Node hover effects caused handle position shifts  
**Solution**: Removed `hover:brightness-105` and handle hover effects

---

## 🔄 Development Workflow

### Critical Rules
1. **Always use `pnpm run build`** for verification - NEVER `pnpm run dev`
2. **Handle progression order**: Always top → middle → bottom (1st = top, 2nd = middle, 3rd = bottom)
3. **Connection limits**: Max 3 handles per side, one connection per handle
4. **No duplicate node restrictions**: REMOVED - multiple connections between same nodes allowed

### Testing Scenarios
1. **Progressive handles**: Create nodes, make connections, verify handle appearance
2. **Mixed connections**: Test left outputs to right inputs and vice versa  
3. **Handle ordering**: Verify sequential connection requirement (0 → 1 → 2)
4. **Edge visibility**: Ensure all edges render correctly without React Flow errors

---

## 📚 Dependencies

### Core Dependencies
- `reactflow`: React Flow library for node-graph functionality
- `zustand`: State management for nodes/edges/selection
- `react-markdown`: Markdown rendering in node bodies
- `lucide-react`: Icon library

### UI Dependencies  
- `@radix-ui/*`: Headless UI components (dialog, dropdown, etc.)
- `tailwindcss`: CSS framework
- `class-variance-authority`: Component variant system

### Development
- `typescript`: Type checking
- `@types/*`: Type definitions
- `eslint`: Code linting

---

## 🎯 Future Improvements

### Progressive Handle Implementation
- Currently all handles are pre-rendered with CSS visibility
- **Future**: Implement true progressive rendering once React Flow timing is resolved
- **Goal**: Only render needed handles + 1 available (performance optimization)

### Enhanced Validation
- **Current**: Basic handle ordering and connection limits
- **Future**: Custom connection rules, node type restrictions, etc.

### Visual Enhancements
- **Handle animations**: Smooth transitions for handle appearance
- **Connection feedback**: Visual indicators for valid connection targets
- **Node templates**: Predefined node types with specific handle configurations

---

## 📝 Code Standards

### File Organization
- **Components**: React components with TypeScript
- **Stores**: Zustand stores for state management  
- **Types**: Shared in component files or separate type files
- **Styles**: Global CSS for React Flow overrides, Tailwind for components

### Naming Conventions
- **Handle IDs**: `left-0`, `right-1`, etc.
- **Edge IDs**: `e-{timestamp}` or descriptive names
- **Node IDs**: Timestamp for new nodes, descriptive for initial nodes
- **Components**: PascalCase, file names match component names

### Code Quality
- **TypeScript**: Strict mode enabled
- **React**: Functional components with hooks
- **State**: Zustand for global state, local state for component-specific data
- **Styling**: Tailwind classes + CSS modules for React Flow overrides

---

## 🔍 Debugging

### Common Issues
1. **Edges not visible**: Check React Flow console errors, verify handle IDs
2. **Handle positioning**: Check `calculateHandlePosition()` and node height measurement
3. **Connection validation**: Review `isValidConnection()` logic in FlowCanvas.tsx
4. **Styling issues**: Check CSS specificity and React Flow class overrides

### Debug Tools
- **Browser DevTools**: React Flow warnings appear in console
- **React DevTools**: Inspect component state and props
- **Debug Logging**: Temporary console.log in handle visibility logic

---

*Last Updated: March 2026*  
*React Flow Version: Latest*  
*Next.js Version: 16.1.4*