import { useCallback, useRef } from 'react'
import { useReactFlow } from '@xyflow/react'
import { uid } from '../utils/uid'

type DragItem = {
  nodeType: string
  label: string
  icon: string
}

/**
 * Hook: 从侧边栏拖拽节点到画布
 */
export function useDragToCanvas() {
  const { screenToFlowPosition } = useReactFlow()
  const dragItem = useRef<DragItem | null>(null)

  const onDragStart = useCallback(
    (_event: React.DragEvent, nodeType: string, label: string, icon: string) => {
      dragItem.current = { nodeType, label, icon }
    },
    []
  )

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      if (!dragItem.current) return

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const newNode = {
        id: uid(),
        type: dragItem.current.nodeType,
        position,
        data: {
          label: dragItem.current.label,
          icon: dragItem.current.icon,
          config: {},
        },
      }

      dragItem.current = null
      return newNode
    },
    [screenToFlowPosition]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move'
    }
  }, [])

  return { onDragStart, onDrop, onDragOver }
}
