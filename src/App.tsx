'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { graphCoreEngine, GraphCoreEngine } from './engine/simulation'
import type { SpectralState, OperationType, ComputationResult } from './types'
import { createSpectralState } from './types'
import { GraphCoreView } from './components/canvas/GraphCoreProcessor'
import { ControlPanel } from './components/ui/ControlPanel'
import { SpectralViewer } from './components/ui/SpectralViewer'
import { SpecificationPanel, Header, Footer } from './components/ui/SpecificationPanel'

function App() {
  const { t, i18n } = useTranslation()
  const engineRef = useRef(graphCoreEngine)
  const [inputA, setInputA] = useState<SpectralState | null>(createSpectralState(0, 0))
  const [inputB, setInputB] = useState<SpectralState | null>(createSpectralState(1, 0))
  const [selectedOperation, setSelectedOperation] = useState<OperationType | null>('ADD')
  const [outputState, setOutputState] = useState<SpectralState | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [activeNodes, setActiveNodes] = useState<string[]>([])
  const [activeNodeIndices, setActiveNodeIndices] = useState<number[]>([])
  const [showSpec, setShowSpec] = useState(true)
  const [showSpectralViewer, setShowSpectralViewer] = useState(true)

  const handleStart = useCallback(() => {
    engineRef.current.start()
    setIsRunning(true)
  }, [])

  const handlePause = useCallback(() => {
    engineRef.current.pause()
    setIsRunning(false)
  }, [])

  const handleReset = useCallback(() => {
    engineRef.current.reset()
    setIsRunning(false)
    setOutputState(null)
    setActiveNodes([])
    setActiveNodeIndices([])
  }, [])

  const handleExecute = useCallback(() => {
    if (!selectedOperation || !inputA) return
    if (selectedOperation !== 'SHIFT' && selectedOperation !== 'MAP' && !inputB) return

    const result = engineRef.current.executeOperation(selectedOperation, inputA, inputB)
    if (result) {
      setOutputState(result.outputState)
      
      const nodeIndices = result.steps.map(s => s.outputState.index)
      setActiveNodeIndices(nodeIndices)
    }
  }, [selectedOperation, inputA, inputB])

  const handleClear = useCallback(() => {
    setInputA(null)
    setInputB(null)
    setSelectedOperation(null)
    setOutputState(null)
    setActiveNodes([])
    setActiveNodeIndices([])
  }, [])

  const handleLanguageChange = useCallback((lang: 'no' | 'en') => {
    i18n.changeLanguage(lang)
  }, [i18n])

  useEffect(() => {
    const updateStatus = (engine: GraphCoreEngine) => {
      const status = engine.getStatus()
      setActiveNodes(status.activeNodes)
    }
    engineRef.current.setUpdateCallback(updateStatus)

    engineRef.current.setComputationCompleteCallback((_result) => {
      // Computation complete callback
    })

    handleStart()

    return () => {
      engineRef.current.pause()
    }
  }, [handleStart])

  return (
    <div className="w-full h-full overflow-hidden bg-graphite-500">
      <Header onLanguageChange={handleLanguageChange} />
      
      <main className="w-full h-full pt-12 pb-10 flex overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0">
          <GraphCoreView engine={engineRef.current} />
        </div>

        <div className="w-80 flex flex-col border-l border-slate-800 bg-graphite-500/50 backdrop-blur-sm">
          <ControlPanel
            inputA={inputA}
            inputB={inputB}
            selectedOperation={selectedOperation}
            outputState={outputState}
            onInputAChange={setInputA}
            onInputBChange={setInputB}
            onOperationChange={setSelectedOperation}
            onExecute={handleExecute}
            onClear={handleClear}
            onStart={handleStart}
            onPause={handlePause}
            onReset={handleReset}
            isRunning={isRunning}
            activeNodes={activeNodes}
          />
        </div>

        <div className="w-80 flex flex-col border-l border-slate-800 bg-graphite-500/50 backdrop-blur-sm">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-2 border-b border-slate-800">
              <span className="label">{t('header.simulation')}</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setShowSpectralViewer(!showSpectralViewer)}
                  className={`px-2 py-1 text-[10px] font-mono rounded transition-colors ${
                    showSpectralViewer ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {t('spectralViewer.title').split(' ')[0]}
                </button>
                <button
                  onClick={() => setShowSpec(!showSpec)}
                  className={`px-2 py-1 text-[10px] font-mono rounded transition-colors ${
                    showSpec ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {t('header.specification')}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin">
              {showSpectralViewer && (
                <SpectralViewer
                  inputA={inputA}
                  inputB={inputB}
                  outputState={outputState}
                  activeNodeIndices={activeNodeIndices}
                />
              )}
              {showSpec && <SpecificationPanel />}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default App