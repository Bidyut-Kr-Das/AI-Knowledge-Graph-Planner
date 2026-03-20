"use client";

import React, { useCallback } from "react";
import { Connection, Edge, useReactFlow, ConnectionMode } from "reactflow";
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from "reactflow";

import CustomNode from "./CustomNode";
import type { MyNodeData } from "./CustomNode";
import DockWrapper from "./dock/DockWrapper";
import SimpleDock from "./dock/SimpleDock";
import useCanvasStore from "@/stores/useCanvasStore";
import NodeCreateDialog from "./NodeCreateDialog";

const initialNodes: { id: string; type: string; position: { x: number; y: number }; data: MyNodeData }[] = [
  {
    id: "1",
    type: "custom",
    position: { x: 80, y: 60 },
    data: {
      label: "Getting Started",
      body: "Learn the **basics** of the platform before moving on to advanced topics.",
    },
  },
  {
    id: "2",
    type: "custom",
    position: { x: 80, y: 220 },
    data: {
      label: "Core Concepts",
      body: ["Nodes & Edges", "State management", "Custom renderers"],
    },
  },
  {
    id: "3",
    type: "custom",
    position: { x: 80, y: 400 },
    data: {
      label: "Next Steps",
    },
  },
  {
    id: "4",
    type: "custom",
    position: { x: 400, y: 140 },
    data: {
      label: "Single Handle Test",
      body: "This node has 1 input and 1 output (centered)",
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: "e1-2",
    source: "1",
    target: "2", 
    sourceHandle: "right-0",
    targetHandle: "left-0",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed },
    pathOptions: {
      borderRadius: 10,
      offset: 20,
    },
    style: {
      strokeWidth: 2,
    },
  },
  {
    id: "e2-3",
    source: "2",
    target: "3",
    sourceHandle: "right-1",
    targetHandle: "left-1",
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed },
    pathOptions: {
      borderRadius: 10,
      offset: 20,
    },
    style: {
      strokeWidth: 2,
    },
  },
  // Test mixed connections: node 4 connecting to left side of node 2 (mixed handle usage)
  {
    id: "e4-2",
    source: "4",
    target: "2",
    sourceHandle: "left-0", // Left handle used as output
    targetHandle: "left-2",  // Third left handle used as input
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed },
    pathOptions: {
      borderRadius: 10,
      offset: 20,
    },
    style: {
      strokeWidth: 2,
    },
  },
];

const nodeTypes = { custom: CustomNode };

export default function FlowCanvas() {
  const nodes = useCanvasStore((s) => s.nodes);
  const edges = useCanvasStore((s) => s.edges);
  const setNodes = useCanvasStore((s) => s.setNodes);
  const setEdges = useCanvasStore((s) => s.setEdges);
  const setSelectedNodeId = useCanvasStore((s) => s.setSelectedNodeId);
  const selectedNodeId = useCanvasStore((s) => s.selectedNodeId);
  const lastCreatedNodeId = useCanvasStore((s: any) => s.lastCreatedNodeId);
  const clearLastCreatedNodeId = useCanvasStore(
    (s: any) => s.clearLastCreatedNodeId,
  );
  const rf = useReactFlow();

  // Initialize store with default nodes and edges on first mount
  React.useEffect(() => {
    if (nodes.length === 0 && edges.length === 0) {
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
  }, []); // Empty dependency array - run only once on mount

  React.useEffect(() => {
    if (!lastCreatedNodeId) return;
    const node = nodes.find((n) => n.id === lastCreatedNodeId);
    if (node) {
      try {
        rf.setCenter(node.position.x, node.position.y, { duration: 300 });
      } catch (err) {
        // ignore
      }
    }
    // setSelectedNodeId(lastCreatedNodeId)
    clearLastCreatedNodeId();
  }, [lastCreatedNodeId, nodes, rf, clearLastCreatedNodeId]);

  // Validation: ensure handle order and prevent duplicate connections
  const isValidConnection = useCallback(
    (connection: Connection) => {
      // Check if source handle is already connected (prevent multiple outgoing from same handle)
      const sourceHandleUsed = edges.some(
        (edge) =>
          edge.source === connection.source &&
          edge.sourceHandle === connection.sourceHandle
      );

      // Check if target handle is already connected (prevent multiple incoming to same handle)
      const targetHandleUsed = edges.some(
        (edge) =>
          edge.target === connection.target &&
          edge.targetHandle === connection.targetHandle
      );

      if (sourceHandleUsed || targetHandleUsed) return false;

      // For handles, enforce order within each side: must use 0 before 1, etc.
      if (connection.sourceHandle) {
        // Extract side and index from handle ID (e.g., "left-0" -> side: "left", index: 0)
        const handleParts = connection.sourceHandle.split('-');
        if (handleParts.length >= 2) {
          const side = handleParts[0]; // "left" or "right"
          const handleIndex = parseInt(handleParts[1]);
          
          const connectedHandlesOnSide = edges
            .filter(e => e.source === connection.source)
            .map(e => e.sourceHandle)
            .filter((h): h is string => h !== null && h !== undefined)
            .filter(h => h.startsWith(`${side}-`))
            .map(h => parseInt(h.split('-')[1]))
            .sort((a, b) => a - b);

          // Must connect handles in order: 0, then 1, then 2
          if (handleIndex > 0) {
            const expectedPreviousHandle = handleIndex - 1;
            if (!connectedHandlesOnSide.includes(expectedPreviousHandle)) {
              return false; // Must connect previous handle first
            }
          }
        }
      }

      return true;
    },
    [edges]
  );

  const onConnect = useCallback(
    (params: Connection) => {
      const id = `e-${Date.now()}`;
      const newEdge = {
        id,
        source: params.source!,
        target: params.target!,
        sourceHandle: params.sourceHandle, // Use actual dragged handle
        targetHandle: params.targetHandle, // Use actual target handle
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed },
        pathOptions: {
          borderRadius: 10,
          offset: 20,
        },
        style: {
          strokeWidth: 2,
        },
      };
      setEdges(edges.concat(newEdge));
    },
    [setEdges, edges],
  );

  return (
    <div className="relative w-full h-full">
      <div
        className="absolute inset-0"
        style={{ width: "100%", height: "100%" }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={(changes) => {
            const next = applyNodeChanges(changes as any, nodes);
            setNodes(next);
          }}
          onEdgesChange={(changes) => {
            const next = applyEdgeChanges(changes as any, edges);
            setEdges(next);
          }}
          onConnect={onConnect}
          isValidConnection={isValidConnection}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          defaultEdgeOptions={{
            type: 'smoothstep',
            style: {
              strokeWidth: 2,
            },
          }}
          fitView
          onNodeClick={(e, node) => {
            setSelectedNodeId(node.id);
          }}
          onPaneClick={() => {
            setSelectedNodeId(null);
          }}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 bottom-4 z-40 pointer-events-auto">
        <SimpleDock />
      </div>
      <NodeCreateDialog />
    </div>
  );
}
