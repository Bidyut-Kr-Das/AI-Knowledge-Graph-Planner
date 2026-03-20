'use client'

import React, { memo, useEffect, useState, useRef } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import ReactMarkdown from 'react-markdown'
import { MoreVertical, Trash2 } from 'lucide-react'
import useCanvasStore from '@/stores/useCanvasStore'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NODE_PALETTE, type NodeColorKey } from '@/lib/nodePalette'

export type MyNodeData = {
  /** Card heading */
  label?: string
  /**
   * Card body — can be:
   *  - a markdown string  (parsed and rendered)
   *  - a ReactNode        (rendered as-is)
   *  - a string[]         (rendered as a <ul> list)
   */
  body?: React.ReactNode | string | string[]
  /** Palette key — if omitted a random colour is assigned at creation time */
  color?: NodeColorKey
  onClick?: (id: string, data?: MyNodeData) => void
}

// ---------------------------------------------------------------------------
// Handle Position Calculator
// ---------------------------------------------------------------------------

/**
 * Calculate vertical position for a handle based on its index
 * and total count, distributed dynamically across the node height.
 * Order is always: top → middle → bottom
 * 
 * @param index - Handle index (0-based)
 * @param total - Total number of handles on this side
 * @param nodeHeight - Height of the node (estimated default: 80px)
 * @returns CSS top value in pixels
 */
function calculateHandlePosition(
  index: number,
  total: number,
  nodeHeight: number = 80
): number {
  const topPadding = 10
  const bottomPadding = 10
  const usableHeight = nodeHeight - topPadding - bottomPadding

  if (total === 1) {
    // Single handle: top position
    return topPadding
  }

  if (total === 2) {
    // Two handles: top and middle
    if (index === 0) return topPadding // top
    return nodeHeight / 2 // middle
  }

  if (total === 3) {
    // Three handles: top, middle, bottom
    if (index === 0) return topPadding // top
    if (index === 1) return nodeHeight / 2 // middle
    return nodeHeight - bottomPadding // bottom
  }

  // Fallback for > 3 handles (evenly distributed)
  const spacing = usableHeight / (total - 1)
  return topPadding + index * spacing
}

// ---------------------------------------------------------------------------
// Hook — tracks .dark class on <html> so colour tokens react to theme changes
// ---------------------------------------------------------------------------

function useIsDark() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const el = document.documentElement
    const sync = () => setIsDark(el.classList.contains('dark'))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(el, { attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  return isDark
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Detect plain markdown string (not a React element, not an array) */
function isMarkdownString(v: unknown): v is string {
  return typeof v === 'string'
}

/** Render the body in the appropriate way */
function NodeBody({ body }: { body: MyNodeData['body'] }) {
  if (!body) return null

  // string[] → bullet list
  if (Array.isArray(body)) {
    return (
      <ul className="mt-1.5 space-y-0.5 list-disc list-inside">
        {body.map((item, i) => (
          <li key={i} className="text-xs text-muted-foreground leading-snug">
            {item}
          </li>
        ))}
      </ul>
    )
  }

  // string → parse as markdown
  if (isMarkdownString(body)) {
    return (
      <div className="mt-1.5 prose prose-xs prose-neutral dark:prose-invert max-w-none
                      [&>p]:text-xs [&>p]:text-muted-foreground [&>p]:leading-snug [&>p]:my-0.5
                      [&>ul]:text-xs [&>ul]:text-muted-foreground [&>ul]:my-0.5 [&>ul]:list-disc [&>ul]:list-inside [&>ul>li]:leading-snug
                      [&>ol]:text-xs [&>ol]:text-muted-foreground [&>ol]:my-0.5 [&>ol]:list-decimal [&>ol]:list-inside [&>ol>li]:leading-snug
                      [&>h1]:text-sm [&>h1]:font-semibold [&>h1]:my-0.5
                      [&>h2]:text-xs [&>h2]:font-semibold [&>h2]:my-0.5
                      [&>h3]:text-xs [&>h3]:font-medium [&>h3]:my-0.5
                      [&>strong]:font-semibold [&>code]:text-xs [&>code]:bg-muted [&>code]:px-0.5 [&>code]:rounded">
        <ReactMarkdown>{body}</ReactMarkdown>
      </div>
    )
  }

  // ReactNode → render directly
  return (
    <div className="mt-1.5 text-xs text-muted-foreground leading-snug nodrag">
      {body}
    </div>
  )
}

// ---------------------------------------------------------------------------
// CustomNode
// ---------------------------------------------------------------------------

const CustomNode: React.FC<NodeProps<MyNodeData>> = ({ id, data }) => {
  const selectedNodeId = useCanvasStore((s) => s.selectedNodeId)
  const removeNode     = useCanvasStore((s) => s.removeNode)
  const edges          = useCanvasStore((s) => s.edges)
  const isDark         = useIsDark()
  
  // Ref to measure actual node height
  const nodeRef = useRef<HTMLDivElement>(null)
  const [nodeHeight, setNodeHeight] = useState(80) // fallback default

  // Measure actual node height after render
  useEffect(() => {
    if (nodeRef.current) {
      const height = nodeRef.current.offsetHeight
      setNodeHeight(height)
    }
  }, [data?.body, data?.label]) // Re-measure when content changes

  // Calculate which handles should be visible based on progressive logic
  const getVisibleHandles = () => {
    // For now, always show all 3 handles on each side to avoid React Flow timing issues
    // TODO: Implement true progressive visibility once React Flow handle registration is fixed
    return {
      left: ['left-0', 'left-1', 'left-2'],
      right: ['right-0', 'right-1', 'right-2'],
    }
  }

  const visibleHandles = getVisibleHandles()

  // Calculate which handles should actually be visible (progressive logic for styling)
  const getHandleVisibility = () => {
    const leftConnections = edges.filter(e => 
      (e.target === id && e.targetHandle?.startsWith('left-')) ||
      (e.source === id && e.sourceHandle?.startsWith('left-'))
    ).length
    
    const rightConnections = edges.filter(e => 
      (e.target === id && e.targetHandle?.startsWith('right-')) ||
      (e.source === id && e.sourceHandle?.startsWith('right-'))
    ).length
    
    return {
      left: Math.min(leftConnections + 1, 3), // Show connected + 1 available
      right: Math.min(rightConnections + 1, 3) // Show connected + 1 available  
    }
  }

  const handleVisibility = getHandleVisibility()

  // Resolve colour tokens — validate the key exists, fall back to teal
  const colorKey: NodeColorKey = NODE_PALETTE[data?.color as NodeColorKey]
    ? (data!.color as NodeColorKey)
    : 'teal'
  const tokens = NODE_PALETTE[colorKey]

  const border = isDark ? tokens.borderDark : tokens.borderLight
  const bg     = isDark ? tokens.bgDark     : tokens.bgLight
  const text   = isDark ? tokens.textDark   : tokens.textLight
  const glow   = tokens.glow

  // Pre-compute alpha variants — replace trailing ) with / alpha)
  const withAlpha = (c: string, a: string) => c.replace(/\)$/, ` / ${a})`)
  const glow30 = withAlpha(glow, '30%')
  const glow12 = withAlpha(glow, '12%')
  const glow40 = withAlpha(glow, '40%')

  const isSelected = selectedNodeId === id

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof data?.onClick === 'function') {
      data.onClick(id, data)
    } else {
      useCanvasStore.getState().setSelectedNodeId(id)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    removeNode(id)
  }

  return (
    <div
      ref={nodeRef}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      style={{
        borderColor:     isSelected ? glow : border,
        backgroundColor: bg,
        boxShadow: isSelected
          ? `0 0 0 2px ${glow}, 0 6px 18px -2px ${glow30}`
          : `0 2px 6px 0 ${glow12}`,
      }}
      className="min-w-40 max-w-70 px-3 py-2.5 cursor-pointer select-none rounded-sm border transition-all duration-150"
    >
      {/* Header row: heading + 3-dot menu */}
      <div className="flex items-start justify-between gap-2">
        {data?.label && (
          <div
            className="font-semibold text-sm capitalize leading-snug"
            style={{
              color:      text,
              textShadow: `0 0 8px ${glow40}`,
            }}
          >
            {data.label}
          </div>
        )}

        {/* 3-dot menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <button
              className="nodrag nopan shrink-0 rounded p-0.5 text-muted-foreground/50 transition-colors"
              aria-label="Node options"
            >
              <MoreVertical className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem
              className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
              onClick={handleDelete}
            >
              <Trash2 className="mr-2 size-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <NodeBody body={data?.body} />

      {/* Dynamic left side handles - bidirectional with loose mode */}
      {visibleHandles.left.map((handleId: string, index: number) => {
        const total = visibleHandles.left.length
        const topPosition = calculateHandlePosition(index, total, nodeHeight)
        const isVisible = index < handleVisibility.left

        return (
          <Handle
            key={handleId}
            type="source" // Use source type, but with loose mode it can be both
            position={Position.Left}
            id={handleId}
            style={{
              background: glow,
              top: `${topPosition}px`,
              opacity: isVisible ? 1 : 0,
              pointerEvents: isVisible ? 'auto' : 'none',
            }}
          />
        )
      })}

      {/* Dynamic right side handles - bidirectional with loose mode */}
      {visibleHandles.right.map((handleId: string, index: number) => {
        const total = visibleHandles.right.length
        const topPosition = calculateHandlePosition(index, total, nodeHeight)
        const isVisible = index < handleVisibility.right

        return (
          <Handle
            key={handleId}
            type="source" // Use source type, but with loose mode it can be both
            position={Position.Right}
            id={handleId}
            style={{
              background: glow,
              top: `${topPosition}px`,
              opacity: isVisible ? 1 : 0,
              pointerEvents: isVisible ? 'auto' : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

export default memo(CustomNode)
