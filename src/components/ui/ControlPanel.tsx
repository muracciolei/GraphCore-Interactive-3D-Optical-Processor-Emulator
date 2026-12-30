'use client'

import { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { graphCoreEngine } from '../../engine/simulation'
import type { SpectralState, OperationType } from '../../types'
import { createSpectralState, spectralStateFromIndex, OPERATIONS, TOTAL_STATES, WAVELENGTH_COUNT, PHASE_COUNT } from '../../types'
import { Button, Select, Label } from './UIPrimitives'

interface ControlPanelProps {
  inputA: SpectralState | null
  inputB: SpectralState | null
  selectedOperation: OperationType | null
  outputState: SpectralState | null
  onInputAChange: (state: SpectralState | null) => void
  onInputBChange: (state: SpectralState | null) => void
  onOperationChange: (op: OperationType | null) => void
  onExecute: () => void
  onClear: () => void
  onStart: () => void
  onPause: () => void
  onReset: () => void
  isRunning: boolean
  activeNodes: string[]
}

export function ControlPanel({
  inputA,
  inputB,
  selectedOperation,
  outputState,
  onInputAChange,
  onInputBChange,
  onOperationChange,
  onExecute,
  onClear,
  onStart,
  onPause,
  onReset,
  isRunning,
  activeNodes,
}: ControlPanelProps) {
  const { t } = useTranslation()
  const [wavelengthA, setWavelengthA] = useState(inputA?.lambdaIndex ?? 0)
  const [phaseA, setPhaseA] = useState(inputA?.phiIndex ?? 0)
  const [wavelengthB, setWavelengthB] = useState(inputB?.lambdaIndex ?? 0)
  const [phaseB, setPhaseB] = useState(inputB?.phiIndex ?? 0)
  const [showSpectralPickerA, setShowSpectralPickerA] = useState(false)
  const [showSpectralPickerB, setShowSpectralPickerB] = useState(false)

  const handleWavelengthAChange = useCallback((value: number) => {
    setWavelengthA(value)
    onInputAChange(createSpectralState(value, phaseA))
  }, [phaseA, onInputAChange])

  const handlePhaseAChange = useCallback((value: number) => {
    setPhaseA(value)
    onInputAChange(createSpectralState(wavelengthA, value))
  }, [wavelengthA, onInputAChange])

  const handleWavelengthBChange = useCallback((value: number) => {
    setWavelengthB(value)
    onInputBChange(createSpectralState(value, phaseB))
  }, [phaseB, onInputBChange])

  const handlePhaseBChange = useCallback((value: number) => {
    setPhaseB(value)
    onInputBChange(createSpectralState(wavelengthB, value))
  }, [wavelengthB, onInputBChange])

  const canExecute = Boolean(selectedOperation && inputA && (OPERATIONS[selectedOperation].requiresTwoInputs ? inputB : true))

  return (
    <div className="panel w-80 h-full flex flex-col overflow-hidden">
      <div className="panel-header">{t('header.processor')}</div>
      
      <div className="p-4 space-y-6 overflow-y-auto flex-1 scrollbar-thin">
        <StatusSection isRunning={isRunning} onStart={onStart} onPause={onPause} onReset={onReset} />
        
        <InputSection
          label={t('inputs.inputA')}
          wavelength={wavelengthA}
          phase={phaseA}
          onWavelengthChange={handleWavelengthAChange}
          onPhaseChange={handlePhaseAChange}
          showPicker={showSpectralPickerA}
          onTogglePicker={setShowSpectralPickerA}
          spectralState={inputA}
        />

        <InputSection
          label={t('inputs.inputB')}
          wavelength={wavelengthB}
          phase={phaseB}
          onWavelengthChange={handleWavelengthBChange}
          onPhaseChange={handlePhaseBChange}
          showPicker={showSpectralPickerB}
          onTogglePicker={setShowSpectralPickerB}
          spectralState={inputB}
        />

        <OperationSection
          selectedOperation={selectedOperation}
          onOperationChange={onOperationChange}
          inputA={inputA}
          inputB={inputB}
        />

        <ExecutionSection
          canExecute={canExecute}
          onExecute={onExecute}
          onClear={onClear}
          isRunning={isRunning}
        />

        <OutputSection outputState={outputState} />

        <ActiveNodesSection activeNodes={activeNodes} />
      </div>
    </div>
  )
}

function StatusSection({ isRunning, onStart, onPause, onReset }: { 
  isRunning: boolean
  onStart: () => void
  onPause: () => void
  onReset: () => void
}) {
  const { t } = useTranslation()
  
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="label">{t('controls.status')}</span>
        <span className={`font-mono text-xs px-2 py-0.5 rounded ${
          isRunning ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-slate-700/50 text-slate-400 border border-slate-600'
        }`}>
          {isRunning ? t('controls.running') : t('controls.stopped')}
        </span>
      </div>
      <div className="flex gap-2">
        <Button onClick={isRunning ? onPause : onStart} variant="primary" className="flex-1">
          {isRunning ? t('controls.pause') : t('controls.start')}
        </Button>
        <Button onClick={onReset} variant="secondary" className="flex-1">
          {t('controls.reset')}
        </Button>
      </div>
    </div>
  )
}

function InputSection({
  label,
  wavelength,
  phase,
  onWavelengthChange,
  onPhaseChange,
  showPicker,
  onTogglePicker,
  spectralState,
}: {
  label: string
  wavelength: number
  phase: number
  onWavelengthChange: (value: number) => void
  onPhaseChange: (value: number) => void
  showPicker: boolean
  onTogglePicker: (show: boolean) => void
  spectralState: SpectralState | null
}) {
  const { t } = useTranslation()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onTogglePicker(!showPicker)}
          className="text-[10px] px-2 py-1"
        >
          {t('inputs.selectState')}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>{t('inputs.wavelength')} (λ)</Label>
          <Select
            value={wavelength}
            onChange={(e) => onWavelengthChange(Number(e.target.value))}
            options={Array.from({ length: WAVELENGTH_COUNT }, (_, i) => ({
              value: i,
              label: `λ${i}`
            }))}
          />
        </div>
        <div>
          <Label>{t('inputs.phase')} (φ)</Label>
          <Select
            value={phase}
            onChange={(e) => onPhaseChange(Number(e.target.value))}
            options={Array.from({ length: PHASE_COUNT }, (_, i) => ({
              value: i,
              label: `φ${i}`
            }))}
          />
        </div>
      </div>

      {spectralState && (
        <div className="font-mono text-xs text-slate-400">
          {t('inputs.spectralState')}: <span className="text-slate-200">{spectralState.index}</span> 
          (λ{spectralState.lambdaIndex}, φ{spectralState.phiIndex})
        </div>
      )}

      {showPicker && (
        <SpectralStatePicker
          onSelect={(state) => {
            onWavelengthChange(state.lambdaIndex)
            onPhaseChange(state.phiIndex)
            onTogglePicker(false)
          }}
          currentState={spectralState}
        />
      )}
    </div>
  )
}

function SpectralStatePicker({
  onSelect,
  currentState,
}: {
  onSelect: (state: SpectralState) => void
  currentState: SpectralState | null
}) {
  const { t } = useTranslation()

  return (
    <div className="mt-3 p-2 bg-slate-900/30 rounded border border-slate-700 max-h-40 overflow-y-auto">
      <div className="font-mono text-xs text-slate-400 mb-2">
        {t('spectralViewer.formula')}
      </div>
      <div className="spectral-grid">
        {Array.from({ length: TOTAL_STATES }, (_, i) => {
          const state = spectralStateFromIndex(i)
          const isSelected = currentState?.index === i
          return (
            <button
              key={i}
              onClick={() => onSelect(state)}
              className={`spectral-cell ${isSelected ? 'active' : ''}`}
              style={{ backgroundColor: `hsl(${state.lambdaIndex * 22.5}, 100%, 20%)` }}
              title={`${t('inputs.wavelength')} λ${state.lambdaIndex}, ${t('inputs.phase')} φ${state.phiIndex}, ${t('inputs.spectralState')} ${state.index}`}
            >
              {state.index}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function OperationSection({
  selectedOperation,
  onOperationChange,
  inputA,
  inputB,
}: {
  selectedOperation: OperationType | null
  onOperationChange: (op: OperationType | null) => void
  inputA: SpectralState | null
  inputB: SpectralState | null
}) {
  const { t } = useTranslation()

  return (
    <div className="space-y-3">
      <span className="label">{t('operations.title')}</span>
      <div className="space-y-2">
        {(Object.keys(OPERATIONS) as OperationType[]).map((opType) => {
          const op = OPERATIONS[opType]
          const requiresTwo = op.requiresTwoInputs
          const canSelect = requiresTwo ? (inputA && inputB) : inputA
          const isSelected = selectedOperation === opType
          
          return (
            <button
              key={opType}
              onClick={() => onOperationChange(canSelect ? opType : null)}
              disabled={!canSelect}
              className={`w-full text-left p-3 rounded border transition-all ${
                isSelected 
                  ? 'border-cyan-500/50 bg-cyan-500/10' 
                  : 'border-slate-700 hover:border-slate-600'
              } ${!canSelect ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-medium">{op.name}</span>
                {requiresTwo && <span className="text-[10px] text-slate-500">A+B</span>}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{t(`operations.description.${opType.toLowerCase()}`)}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ExecutionSection({
  canExecute,
  onExecute,
  onClear,
  isRunning,
}: {
  canExecute: boolean
  onExecute: () => void
  onClear: () => void
  isRunning: boolean
}) {
  const { t } = useTranslation()

  return (
    <div className="space-y-2 pt-2 border-t border-slate-800">
      <span className="label">{t('controls.execution')}</span>
      <div className="flex gap-2">
        <Button
          onClick={onExecute}
          disabled={!canExecute || isRunning}
          variant="primary"
          className="flex-1"
        >
          {t('controls.execute')}
        </Button>
        <Button
          onClick={onClear}
          disabled={isRunning}
          variant="secondary"
          className="flex-1"
        >
          {t('controls.clear')}
        </Button>
      </div>
      {!canExecute && (
        <p className="text-[11px] text-slate-500">{t('messages.selectTwoInputs')}</p>
      )}
    </div>
  )
}

function OutputSection({ outputState }: { outputState: SpectralState | null }) {
  const { t } = useTranslation()

  if (!outputState) {
    return (
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <span className="label">{t('output.title')}</span>
        <div className="p-3 bg-slate-900/30 rounded border border-slate-700 text-center text-slate-500">
          {t('output.noResult')}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2 pt-2 border-t border-slate-800">
      <span className="label">{t('output.title')}</span>
      <div className="p-3 bg-slate-900/30 rounded border border-amber-500/30">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-sm">{t('output.spectralState')}</span>
          <span className="font-mono text-lg font-bold text-amber-400">{outputState.index}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-500">{t('output.wavelength')}</span>
            <div className="font-mono text-slate-200">λ{outputState.lambdaIndex}</div>
          </div>
          <div>
            <span className="text-slate-500">{t('output.phase')}</span>
            <div className="font-mono text-slate-200">φ{outputState.phiIndex}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ActiveNodesSection({ activeNodes }: { activeNodes: string[] }) {
  const { t } = useTranslation()
  const nodes = graphCoreEngine.getNodes()
  const active = nodes.filter(n => activeNodes.includes(n.id))

  return (
    <div className="space-y-2 pt-2 border-t border-slate-800">
      <span className="label">{t('nodes.title')}</span>
      <div className="max-h-32 overflow-y-auto space-y-1">
        {active.length === 0 ? (
          <p className="text-[11px] text-slate-500 text-center py-2">{t('nodes.idle')}</p>
        ) : (
          active.map((node) => (
            <div key={node.id} className="flex items-center gap-2 p-2 bg-slate-900/30 rounded border border-slate-700">
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: NODE_COLORS[node.type] }}
              />
              <span className="font-mono text-xs text-slate-300 flex-1">{node.type}</span>
              <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                node.state === 'processing' ? 'bg-amber-500/20 text-amber-400' :
                node.state === 'active' ? 'bg-green-500/20 text-green-400' :
                'bg-slate-700/50 text-slate-500'
              }`}>
                {t(`nodes.${node.state}`)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const NODE_COLORS: Record<string, string> = {
  interference: '#ff6b6b',
  waveguide: '#4ecdc4',
  cavity: '#ffe66d',
  routing: '#a8e6cf',
  memory: '#d4a5ff',
  input: '#74b9ff',
  output: '#fd79a8',
}