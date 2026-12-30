import * as THREE from 'three'
import type {
  SpectralState,
  OperationType,
  ComputationResult,
  ComputationStep,
  NodeType,
  ComputationalNode,
  SignalPropagation,
} from '../types'
import {
  createSpectralState,
  OPERATIONS,
  WAVELENGTH_COUNT,
  PHASE_COUNT,
} from '../types'

export class GraphCoreEngine {
  private nodes: Map<string, ComputationalNode> = new Map()
  private signals: SignalPropagation[] = []
  private signalIdCounter = 0
  private nodeIdCounter = 0
  private animationFrame: number | null = null
  private lastTimestamp = 0
  private onUpdate: ((engine: GraphCoreEngine) => void) | null = null
  private onComputationComplete: ((result: ComputationResult) => void) | null = null
  
  private readonly signalSpeed = 0.02
  private readonly nodeProcessingTime = 500

  constructor() {
    this.initializeProcessorTopology()
  }

  private initializeProcessorTopology(): void {
    this.nodes.clear()
    this.nodeIdCounter = 0

    const createNode = (type: NodeType, position: [number, number, number]): ComputationalNode => {
      const id = `node_${this.nodeIdCounter++}`
      const node: ComputationalNode = {
        id,
        type,
        position,
        connections: [],
        state: 'idle',
      }
      this.nodes.set(id, node)
      return node
    }

    const connectNodes = (fromId: string, toId: string): void => {
      const fromNode = this.nodes.get(fromId)
      const toNode = this.nodes.get(toId)
      if (fromNode && toNode) {
        if (!fromNode.connections.includes(toId)) {
          fromNode.connections.push(toId)
        }
        if (!toNode.connections.includes(fromId)) {
          toNode.connections.push(fromId)
        }
      }
    }

    const inputA = createNode('input', [-8, 0, 0])
    const inputB = createNode('input', [-8, 0, 4])

    const routing1 = createNode('routing', [-4, 2, 1])
    const routing2 = createNode('routing', [-4, -2, 3])

    const waveguide1 = createNode('waveguide', [0, 2, 1])
    const waveguide2 = createNode('waveguide', [0, -2, 3])
    const waveguide3 = createNode('waveguide', [0, 0, 2])

    const interference = createNode('interference', [4, 0, 2])

    const cavity1 = createNode('cavity', [6, 3, 2])
    const cavity2 = createNode('cavity', [6, -3, 2])

    const routing3 = createNode('routing', [8, 1, 2])
    const routing4 = createNode('routing', [8, -1, 2])

    const memory = createNode('memory', [10, 0, 2])

    const output = createNode('output', [12, 0, 2])

    connectNodes(inputA.id, routing1.id)
    connectNodes(inputB.id, routing2.id)
    connectNodes(routing1.id, waveguide1.id)
    connectNodes(routing2.id, waveguide2.id)
    connectNodes(waveguide1.id, waveguide3.id)
    connectNodes(waveguide2.id, waveguide3.id)
    connectNodes(waveguide3.id, interference.id)
    connectNodes(interference.id, cavity1.id)
    connectNodes(interference.id, cavity2.id)
    connectNodes(cavity1.id, routing3.id)
    connectNodes(cavity2.id, routing4.id)
    connectNodes(routing3.id, memory.id)
    connectNodes(routing4.id, memory.id)
    connectNodes(memory.id, output.id)
  }

  public setUpdateCallback(callback: (engine: GraphCoreEngine) => void): void {
    this.onUpdate = callback
  }

  public setComputationCompleteCallback(callback: (result: ComputationResult) => void): void {
    this.onComputationComplete = callback
  }

  public getNodes(): ComputationalNode[] {
    return Array.from(this.nodes.values())
  }

  public getSignals(): SignalPropagation[] {
    return this.signals
  }

  public getNode(id: string): ComputationalNode | undefined {
    return this.nodes.get(id)
  }

  public executeOperation(
    operationType: OperationType,
    inputA: SpectralState | null,
    inputB: SpectralState | null
  ): ComputationResult | null {
    if (OPERATIONS[operationType].requiresTwoInputs && (!inputA || !inputB)) {
      return null
    }
    if (!OPERATIONS[operationType].requiresTwoInputs && !inputA) {
      return null
    }

    const steps: ComputationStep[] = []
    let outputState: SpectralState

    switch (operationType) {
      case 'ADD':
        outputState = this.executeADD(inputA!, inputB!, steps)
        break
      case 'SHIFT':
        outputState = this.executeSHIFT(inputA!, steps)
        break
      case 'MAP':
        outputState = this.executeMAP(inputA!, steps)
        break
      case 'INTERFERE':
        outputState = this.executeINTERFERE(inputA!, inputB!, steps)
        break
      default:
        return null
    }

    const result: ComputationResult = {
      outputState,
      steps,
      timestamp: Date.now(),
    }

    this.animateComputation(steps)
    
    if (this.onComputationComplete) {
      setTimeout(() => this.onComputationComplete!(result), this.calculateTotalDuration(steps))
    }

    return result
  }

  private executeADD(inputA: SpectralState, inputB: SpectralState, steps: ComputationStep[]): SpectralState {
    const newLambda = (inputA.lambdaIndex + inputB.lambdaIndex) % WAVELENGTH_COUNT
    const newPhi = (inputA.phiIndex + inputB.phiIndex) % PHASE_COUNT
    const outputState = createSpectralState(newLambda, newPhi)

    steps.push({
      nodeId: this.findNodeByType('interference')?.id || 'interference',
      nodeType: 'interference',
      inputStates: [inputA, inputB],
      outputState,
      duration: this.nodeProcessingTime,
      description: `ADD_spectral: λ${inputA.lambdaIndex}+λ${inputB.lambdaIndex}→λ${newLambda}, φ${inputA.phiIndex}+φ${inputB.phiIndex}→φ${newPhi}`,
    })

    return outputState
  }

  private executeSHIFT(inputA: SpectralState, steps: ComputationStep[]): SpectralState {
    const newPhi = (inputA.phiIndex + 1) % PHASE_COUNT
    const newLambda = newPhi === 0 ? (inputA.lambdaIndex + 1) % WAVELENGTH_COUNT : inputA.lambdaIndex
    const outputState = createSpectralState(newLambda, newPhi)

    steps.push({
      nodeId: this.findNodeByType('cavity')?.id || 'cavity',
      nodeType: 'cavity',
      inputStates: [inputA],
      outputState,
      duration: this.nodeProcessingTime,
      description: `SHIFT_spectral: φ${inputA.phiIndex}→φ${newPhi}${newLambda !== inputA.lambdaIndex ? `, λ${inputA.lambdaIndex}→λ${newLambda}` : ''}`,
    })

    return outputState
  }

  private executeMAP(inputA: SpectralState, steps: ComputationStep[]): SpectralState {
    const newLambda = (inputA.lambdaIndex + 8) % WAVELENGTH_COUNT
    const newPhi = (inputA.phiIndex + 8) % PHASE_COUNT
    const outputState = createSpectralState(newLambda, newPhi)

    steps.push({
      nodeId: this.findNodeByType('routing')?.id || 'routing',
      nodeType: 'routing',
      inputStates: [inputA],
      outputState,
      duration: this.nodeProcessingTime,
      description: `MAP_spectral: Topological relocation λ${inputA.lambdaIndex}→λ${newLambda}, φ${inputA.phiIndex}→φ${newPhi}`,
    })

    return outputState
  }

  private executeINTERFERE(inputA: SpectralState, inputB: SpectralState, steps: ComputationStep[]): SpectralState {
    const interferenceLambda = (inputA.lambdaIndex * inputB.lambdaIndex) % WAVELENGTH_COUNT
    const interferencePhi = Math.abs(inputA.phiIndex - inputB.phiIndex) % PHASE_COUNT
    const outputState = createSpectralState(interferenceLambda, interferencePhi)

    steps.push({
      nodeId: this.findNodeByType('interference')?.id || 'interference',
      nodeType: 'interference',
      inputStates: [inputA, inputB],
      outputState,
      duration: this.nodeProcessingTime * 2,
      description: `INTERFERE: Non-linear collision λ${inputA.lambdaIndex}×λ${inputB.lambdaIndex}→λ${interferenceLambda}, |φ${inputA.phiIndex}-φ${inputB.phiIndex}|→φ${interferencePhi}`,
    })

    return outputState
  }

  private findNodeByType(type: NodeType): ComputationalNode | undefined {
    for (const node of this.nodes.values()) {
      if (node.type === type) return node
    }
    return undefined
  }

  private calculateTotalDuration(steps: ComputationStep[]): number {
    return steps.reduce((sum, step) => sum + step.duration, 0) + steps.length * 300
  }

  private animateComputation(steps: ComputationStep[]): void {
    let currentStepIndex = 0
    const processStep = () => {
      if (currentStepIndex >= steps.length) return

      const step = steps[currentStepIndex]
      const sourceNode = this.findSourceNodeForStep(step, currentStepIndex)
      const targetNode = this.nodes.get(step.nodeId)

      if (sourceNode && targetNode) {
        this.launchSignal(sourceNode.id, targetNode.id, step.inputStates[0], step.duration)
        
        setTimeout(() => {
          targetNode.state = 'processing'
          setTimeout(() => {
            targetNode.state = 'active'
            currentStepIndex++
            processStep()
          }, step.duration)
        }, 300)
      } else {
        currentStepIndex++
        processStep()
      }
    }

    processStep()
  }

  private findSourceNodeForStep(_step: ComputationStep, stepIndex: number): ComputationalNode | undefined {
    if (stepIndex === 0) {
      return this.findNodeByType('input')
    }
    return this.findNodeByType(stepIndex % 2 === 0 ? 'waveguide' : 'routing')
  }

  private launchSignal(
    sourceId: string,
    targetId: string,
    state: SpectralState,
    _duration: number
  ): void {
    const sourceNode = this.nodes.get(sourceId)
    const targetNode = this.nodes.get(targetId)
    
    if (!sourceNode || !targetNode) return

    const signal: SignalPropagation = {
      id: `signal_${this.signalIdCounter++}`,
      state,
      sourceNodeId: sourceId,
      targetNodeId: targetId,
      progress: 0,
      startTime: Date.now(),
      wavelength: state.lambdaIndex,
      color: this.getSignalColor(state),
    }

    this.signals.push(signal)
    sourceNode.state = 'active'
    targetNode.state = 'processing'
  }

  private getSignalColor(state: SpectralState): string {
    const hue = (state.lambdaIndex / WAVELENGTH_COUNT) * 360
    const saturation = 80 + (state.phiIndex / PHASE_COUNT) * 20
    const lightness = 40 + (state.phiIndex / PHASE_COUNT) * 30
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`
  }

  public start(): void {
    if (this.animationFrame) return
    this.lastTimestamp = performance.now()
    this.animate()
  }

  public pause(): void {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }
  }

  public reset(): void {
    this.pause()
    this.signals = []
    for (const node of this.nodes.values()) {
      node.state = 'idle'
      node.currentSignal = undefined
    }
    this.notifyUpdate()
  }

  private animate(): void {
    const now = performance.now()
    const deltaTime = now - this.lastTimestamp
    this.lastTimestamp = now

    this.updateSignals(deltaTime)
    this.notifyUpdate()

    this.animationFrame = requestAnimationFrame(() => this.animate())
  }

  private updateSignals(deltaTime: number): void {
    const completedSignals: string[] = []

    for (const signal of this.signals) {
      signal.progress += this.signalSpeed * deltaTime / 16.67

      if (signal.progress >= 1) {
        completedSignals.push(signal.id)
        const targetNode = this.nodes.get(signal.targetNodeId)
        if (targetNode) {
          targetNode.state = 'active'
        }
      }
    }

    this.signals = this.signals.filter(s => !completedSignals.includes(s.id))

    for (const node of this.nodes.values()) {
      if (node.state === 'active' && !this.signals.some(s => s.targetNodeId === node.id)) {
        setTimeout(() => {
          if (node.state === 'active' && !this.signals.some(s => s.targetNodeId === node.id)) {
            node.state = 'idle'
          }
        }, 2000)
      }
    }
  }

  private notifyUpdate(): void {
    if (this.onUpdate) {
      this.onUpdate(this)
    }
  }

  public getStatus() {
    return {
      running: this.animationFrame !== null,
      activeNodes: Array.from(this.nodes.values()).filter(n => n.state !== 'idle').map(n => n.id),
      signalsInFlight: this.signals.length,
      nodeCount: this.nodes.size,
    }
  }
}

export const graphCoreEngine = new GraphCoreEngine()