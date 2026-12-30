'use client'

import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { SpectralState } from '../../types'
import { TOTAL_STATES, WAVELENGTH_COUNT, PHASE_COUNT, spectralStateFromIndex, getWavelengthColor } from '../../types'

interface SpectralViewerProps {
  inputA: SpectralState | null
  inputB: SpectralState | null
  outputState: SpectralState | null
  activeNodeIndices: number[]
}

export function SpectralViewer({ inputA, inputB, outputState, activeNodeIndices }: SpectralViewerProps) {
  const { t } = useTranslation()

  const cells = useMemo(() => {
    return Array.from({ length: TOTAL_STATES }, (_, i) => {
      const state = spectralStateFromIndex(i)
      let cellType: 'default' | 'input-a' | 'input-b' | 'output' | 'active' = 'default'
      
      if (inputA && state.index === inputA.index) cellType = 'input-a'
      else if (inputB && state.index === inputB.index) cellType = 'input-b'
      else if (outputState && state.index === outputState.index) cellType = 'output'
      else if (activeNodeIndices.includes(state.index)) cellType = 'active'
      
      return { state, cellType }
    })
  }, [inputA, inputB, outputState, activeNodeIndices])

  const getCellClass = (cellType: string) => {
    const base = 'spectral-cell font-mono text-[10px] flex items-center justify-center transition-all duration-150 cursor-pointer border'
    switch (cellType) {
      case 'input-a': return `${base} input-a border-blue-500/50 bg-blue-500/10`
      case 'input-b': return `${base} input-b border-purple-500/50 bg-purple-500/10`
      case 'output': return `${base} output border-amber-500/50 bg-amber-500/10`
      case 'active': return `${base} active border-cyan-500/50 bg-cyan-500/10`
      default: return `${base} border-slate-800 bg-slate-900/30 hover:border-slate-600`
    }
  }

  const getCellStyle = (state: SpectralState) => ({
    backgroundColor: `hsl(${state.lambdaIndex * 22.5}, 80%, 15%)`,
    color: getWavelengthColor(state.lambdaIndex),
  })

  return (
    <div className="panel w-full h-96 overflow-hidden flex flex-col">
      <div className="panel-header">{t('spectralViewer.title')}</div>
      
      <div className="p-3 space-y-4 overflow-y-auto flex-1 scrollbar-thin">
        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono px-2">
          <span>{t('spectralViewer.wavelengthAxis')}</span>
          <span>{t('spectralViewer.formula')}</span>
        </div>

        <div className="flex gap-2">
          <div className="w-8 flex flex-col-reverse space-y-1">
            {Array.from({ length: WAVELENGTH_COUNT }, (_, i) => (
              <div key={i} className="w-8 h-8 flex items-center justify-center text-[9px] font-mono text-slate-500">
                λ{i}
              </div>
            ))}
          </div>
          
          <div className="flex-1 overflow-x-auto">
            <div className="spectral-grid min-w-max" style={{ gridTemplateColumns: `repeat(${PHASE_COUNT}, 28px)` }}>
              {cells.map(({ state, cellType }) => (
                <button
                  key={state.index}
                  className={getCellClass(cellType)}
                  style={getCellStyle(state)}
                  disabled={true}
                  title={`${t('inputs.wavelength')} λ${state.lambdaIndex}, ${t('inputs.phase')} φ${state.phiIndex}, ${t('inputs.spectralState')} ${state.index}`}
                >
                  {state.index}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-2 border-t border-slate-800">
          <div className="w-8" />
          <div className="flex-1 flex items-center justify-center space-x-1 text-[9px] font-mono text-slate-500">
            {Array.from({ length: PHASE_COUNT }, (_, i) => (
              <div key={i} className="w-7 text-center">φ{i}</div>
            ))}
          </div>
        </div>

        <Legend />
      </div>
    </div>
  )
}

function Legend() {
  const { t } = useTranslation()
  
  const items = [
    { color: 'bg-slate-900/30 border-slate-800', label: t('spectralViewer.legend.available') },
    { color: 'bg-blue-500/10 border-blue-500/50', label: t('spectralViewer.legend.inputA') },
    { color: 'bg-purple-500/10 border-purple-500/50', label: t('spectralViewer.legend.inputB') },
    { color: 'bg-amber-500/10 border-amber-500/50', label: t('spectralViewer.legend.output') },
    { color: 'bg-cyan-500/10 border-cyan-500/50', label: t('spectralViewer.legend.active') },
  ]

  return (
    <div className="flex flex-wrap gap-3 pt-2 text-[10px] font-mono">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5 text-slate-400">
          <span className={`w-3 h-3 rounded border ${item.color}`} />
          {item.label}
        </span>
      ))}
    </div>
  )
}