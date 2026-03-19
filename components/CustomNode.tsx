'use client'

import React, { memo, useEffect, useState } from 'react'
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
  /** Number of input handles on the left (default: 1) */
  inputCount?: number
  /** Number of output handles on the right (default: 1) */
  outputCount?: number
}

// ---------------------------------------------------------------------------
// Handle Position Calculator
// ---------------------------------------------------------------------------

/**
 * Calculate vertical position for a handle based on its index
 * and total count, distributed dynamically across the node height.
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
    // Single handle: center
    return nodeHeight / 2
  }

  if (total === 2) {
    // Two handles: top and bottom
    return index === 0 ? topPadding : nodeHeight - bottomPadding
  }

  if (total === 3) {
    // Three handles: top, middle, bottom
    if (index === 0) return topPadding
    if (index === 1) return nodeHeight / 2
    return nodeHeight - bottomPadding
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
  const isDark         = useIsDark()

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
      className="min-w-40 max-w-70 px-3 py-2.5 cursor-pointer select-none rounded-sm border transition-all duration-150 hover:brightness-105"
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
              className="nodrag nopan shrink-0 rounded p-0.5 text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted/50 transition-colors"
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

      {/* Dynamic input handles (left side) */}
      {Array.from({ length: data?.inputCount || 1 }).map((_, index) => {
        const total = data?.inputCount || 1
        const topPosition = calculateHandlePosition(index, total)

        return (
          <Handle
            key={`input-${index}`}
            type="target"
            position={Position.Left}
            id={`input-${index}`}
            style={{
              background: glow,
              top: `${topPosition}px`,
            }}
          />
        )
      })}

      {/* Dynamic output handles (right side) */}
      {Array.from({ length: data?.outputCount || 1 }).map((_, index) => {
        const total = data?.outputCount || 1
        const topPosition = calculateHandlePosition(index, total)

        return (
          <Handle
            key={`output-${index}`}
            type="source"
            position={Position.Right}
            id={`output-${index}`}
            style={{
              background: glow,
              top: `${topPosition}px`,
            }}
          />
        )
      })}
    </div>
  )
}

export default memo(CustomNode)
