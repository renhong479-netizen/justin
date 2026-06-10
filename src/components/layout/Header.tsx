import { useCallback } from 'react'
import PipelineProgress from '../pipeline/PipelineProgress'
import { useAppStore } from '../../store/appStore'
import { useWorkflowStore } from '../../store/workflowStore'
import { useExecutionStore } from '../../store/executionStore'
import { useWorkflowExecution } from '../../hooks/useWorkflowExecution'
import type { PipelineStep } from '../../types'

type AppMode = 'quick' | 'editor'

interface HeaderProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
}

export default function Header({ mode, onModeChange }: HeaderProps) {
  const currentStep = useAppStore((s) => s.currentStep)
  const setStep = useAppStore((s) => s.setStep)
  const resetPipeline = useAppStore((s) => s.reset)

  const workflowName = useWorkflowStore((s) => s.workflowName)
  const saveWorkflow = useWorkflowStore((s) => s.saveWorkflow)
  const resetWorkflow = useWorkflowStore((s) => s.resetWorkflow)

  const isRunning = useExecutionStore((s) => s.isRunning)
  const { run } = useWorkflowExecution()

  const handleStepClick = (step: PipelineStep) => {
    setStep(step)
  }

  const handleRun = useCallback(async () => {
    if (isRunning) return
    try {
      await run()
    } catch (err) {
      console.error('Workflow execution failed:', err)
    }
  }, [run, isRunning])

  const handleModeSwitch = (newMode: AppMode) => {
    if (newMode === mode) return
    if (newMode === 'editor') {
      // Reset pipeline state when switching to editor
      resetPipeline()
    }
    onModeChange(newMode)
  }

  return (
    <header className="shrink-0 bg-surface-200 border-b border-gray-700/50 px-6 py-3">
      <div className="flex items-center gap-6 max-w-full mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xl">🎨</span>
          <span className="text-sm font-semibold text-gray-200">
            AI 电商图生成器
          </span>
        </div>

        {/* Quick mode: Pipeline progress */}
        {mode === 'quick' && (
          <div className="flex-1 flex justify-center">
            <PipelineProgress currentStep={currentStep} onStepClick={handleStepClick} />
          </div>
        )}

        {/* Editor mode: workflow name + actions */}
        {mode === 'editor' && (
          <div className="flex-1 flex items-center justify-center gap-3">
            <input
              value={workflowName}
              onChange={(e) => useWorkflowStore.getState().setWorkflowName(e.target.value)}
              className="text-sm text-gray-300 bg-transparent border-b border-transparent hover:border-gray-600 focus:border-accent outline-none px-1 text-center min-w-[120px]"
              placeholder="工作流名称"
            />
            <button
              onClick={saveWorkflow}
              className="text-[10px] text-gray-500 hover:text-accent transition-colors"
              title="保存工作流"
            >
              💾 保存
            </button>
            <button
              onClick={resetWorkflow}
              className="text-[10px] text-gray-500 hover:text-accent transition-colors"
              title="重置为预设"
            >
              🔄 预设
            </button>
          </div>
        )}

        {/* Mode toggle + Run button */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mode tabs */}
          <div className="flex bg-surface-100 rounded-lg border border-gray-700/50 p-0.5">
            <button
              onClick={() => handleModeSwitch('quick')}
              className={`px-3 py-1.5 text-[11px] font-medium rounded-md transition-all ${
                mode === 'quick'
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              ⚡ 快速
            </button>
            <button
              onClick={() => handleModeSwitch('editor')}
              className={`px-3 py-1.5 text-[11px] font-medium rounded-md transition-all ${
                mode === 'editor'
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              🧩 编辑器
            </button>
          </div>

          {/* Run button (editor only) */}
          {mode === 'editor' && (
            <button
              onClick={handleRun}
              disabled={isRunning}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                isRunning
                  ? 'bg-surface-100 text-gray-500 cursor-not-allowed'
                  : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 hover:text-green-300 border border-green-500/30'
              }`}
            >
              {isRunning ? '⏳ 运行中' : '▶ 运行'}
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
