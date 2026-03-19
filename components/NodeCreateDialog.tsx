'use client'

import React, { useEffect, useRef } from 'react'
import useCanvasStore from '@/stores/useCanvasStore'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogPrimitive,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { NODE_PALETTE, NODE_COLOR_KEYS, type NodeColorKey } from '@/lib/nodePalette'

export default function NodeCreateDialog() {
  const isOpen    = useCanvasStore((s) => s.isCreateDialogOpen)
  const label     = useCanvasStore((s) => s.createDialogDraftLabel)
  const body      = useCanvasStore((s) => s.createDialogDraftBody)
  const color     = useCanvasStore((s) => s.createDialogDraftColor)
  const setLabel  = useCanvasStore((s) => s.setCreateDialogLabel)
  const setBody   = useCanvasStore((s) => s.setCreateDialogBody)
  const setColor  = useCanvasStore((s) => s.setCreateDialogColor)
  const create    = useCanvasStore((s) => s.createNodeFromDialog)
  const close     = useCanvasStore((s) => s.closeCreateDialog)

  const labelRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isOpen) labelRef.current?.focus()
  }, [isOpen])

  const onSubmit = () => {
    if (!label?.trim()) return
    create()
    close()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      onSubmit()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) close() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create node</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-1">
          {/* Heading */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="node-label">
              Heading <span className="text-destructive">*</span>
            </label>
            <Input
              id="node-label"
              ref={labelRef}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSubmit()
                onKeyDown(e)
              }}
              placeholder="Node heading"
              autoComplete="off"
            />
          </div>

          {/* Colour picker */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Colour
              <span className="ml-1.5 font-normal text-muted-foreground/60">
                optional &middot; random if not chosen
              </span>
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {NODE_COLOR_KEYS.map((key) => {
                const isActive = color === key
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={key}
                    title={key}
                    onClick={() => setColor(isActive ? null : key)}
                    className={[
                      'size-5 rounded-full transition-all duration-150 shrink-0',
                      isActive ? 'scale-125' : 'opacity-70 hover:opacity-100 hover:scale-110',
                    ].join(' ')}
                    style={{
                      background:  NODE_PALETTE[key].swatch,
                      boxShadow:   isActive
                        ? `0 0 0 2px var(--background), 0 0 0 4px ${NODE_PALETTE[key].swatch}`
                        : undefined,
                    }}
                  />
                )
              })}
              {color && (
                <button
                  type="button"
                  onClick={() => setColor(null)}
                  className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors ml-1"
                >
                  clear
                </button>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="node-body">
              Body
              <span className="ml-1.5 font-normal text-muted-foreground/60">
                optional &middot; markdown supported
              </span>
            </label>
            <textarea
              id="node-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={"Add a description or use markdown…\n\n- Item one\n- Item two"}
              rows={4}
              className="border-input placeholder:text-muted-foreground dark:bg-input/30 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none resize-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50"
            />
            <p className="text-xs text-muted-foreground/50">
              Tip: <kbd className="font-mono">Ctrl</kbd>+<kbd className="font-mono">Enter</kbd> to create
            </p>
          </div>
        </div>

        <DialogFooter>
          <DialogPrimitive.Close asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogPrimitive.Close>
          <Button onClick={onSubmit} disabled={!label?.trim()}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
