import { useCallback, useRef } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Connection,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useWorkflowStore } from '../../store/workflowStore'
import { useDragToCanvas } from '../../hooks/useDragToCanvas'
import BaseNode from './BaseNode'

const CUSTOM_NODE_TYPES = {
  themeInput: BaseNode,
  deepseekCopy: BaseNode,
  seedreamImage: BaseNode,
  imageGallery: BaseNode,
}

export default function WorkflowCanvas() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const edges = useWorkflowStore((s) => s.edges)
  const setNodes = useWorkflowStore((s) => s.setNodes)
  const setEdges = useWorkflowStore((s) => s.setEdges)
  const addNode = useWorkflowStore((s) => s.addNode)
  const removeNode = useWorkflowStore((s) => s.removeNode)
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode)

  const { onDragStart, onDrop, onDragOver } = useDragToCanvas()
  const reactFlowWrapper = useRef<HTMLDivElement>(null)

  // ---- React Flow change handlers (use utils from v12) ----
  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes(applyNodeChanges(changes, nodes)),
    [nodes, setNodes]
  )

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges(applyEdgeChanges(changes, edges)),
    [edges, setEdges]
  )

  // ---- Connection handling ----
  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return
      const newEdge: Edge = {
        id: `e_${connection.source}_${connection.target}`,
        source: connection.source,
        target: connection.target,
        animated: true,
      }
      setEdges([...edges, newEdge])
    },
    [edges, setEdges]
  )

  // ---- Drop handler for new nodes from sidebar ----
  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      const newNode = onDrop(event)
      if (newNode) {
        addNode(newNode as Node)
      }
    },
    [onDrop, addNode]
  )

  // ---- Delete key handling ----
  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        const selectedNodeId = useWorkflowStore.getState().selectedNodeId
        if (selectedNodeId) {
          removeNode(selectedNodeId)
        }
      }
    },
    [removeNode]
  )

  // ---- Node click → select ----
  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id)
    },
    [setSelectedNode]
  )

  // ---- Canvas click → deselect ----
  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [setSelectedNode])

  return (
    <div
      ref={reactFlowWrapper}
      className="flex-1 h-full"
      onDragOver={onDragOver}
      onDrop={handleDrop}
      onKeyDown={onKeyDown}
      tabIndex={0}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={CUSTOM_NODE_TYPES}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        deleteKeyCode={['Delete', 'Backspace']}
        multiSelectionKeyCode={['Shift']}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        }}
        style={{ background: '#11111b' }}
      >
        <Background color="#313244" gap={24} size={1} />
        <Controls
          className="[&>button]:!bg-surface-200 [&>button]:!border-gray-600/50 [&>button]:!text-gray-300 [&>button]:hover:!bg-surface-100 [&>svg]:!fill-gray-300"
          position="bottom-left"
        />
        <MiniMap
          nodeColor={(node) => {
            switch (node.type) {
              case 'themeInput': return '#6366f1'
              case 'deepseekCopy': return '#a78bfa'
              case 'seedreamImage': return '#f472b6'
              case 'imageGallery': return '#34d399'
              default: return '#6b7280'
            }
          }}
          maskColor="rgba(0,0,0,0.7)"
          style={{ background: '#181825', border: '1px solid #313244' }}
        />
      </ReactFlow>
    </div>
  )
}
