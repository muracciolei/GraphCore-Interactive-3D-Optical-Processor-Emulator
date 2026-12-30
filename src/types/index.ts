export interface SpectralState {
  lambdaIndex: number
  phiIndex: number
  index: number
}

export interface SpectralInput {
  state: SpectralState | null
  label: 'A' | 'B'
}

export type OperationType = 'ADD' | 'SHIFT' | 'MAP' | 'INTERFERE'

export interface Operation {
  type: OperationType
  name: string
  description: string
  requiresTwoInputs: boolean
}

export interface ComputationResult {
  outputState: SpectralState
  steps: ComputationStep[]
  timestamp: number
}

export interface ComputationStep {
  nodeId: string
  nodeType: NodeType
  inputStates: SpectralState[]
  outputState: SpectralState
  duration: number
  description: string
}

export type NodeType = 
  | 'interference'
  | 'waveguide'
  | 'cavity'
  | 'routing'
  | 'memory'
  | 'input'
  | 'output'

export interface ComputationalNode {
  id: string
  type: NodeType
  position: [number, number, number]
  connections: string[]
  state: 'idle' | 'active' | 'processing'
  currentSignal?: SignalPropagation
}

export interface SignalPropagation {
  id: string
  state: SpectralState
  sourceNodeId: string
  targetNodeId: string
  progress: number
  startTime: number
  wavelength: number
  color: string
}

export interface ProcessorStatus {
  running: boolean
  currentOperation: OperationType | null
  activeNodes: string[]
  signalsInFlight: number
  lastComputation: ComputationResult | null
}

export interface ViewportSettings {
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
  viewMode: 'perspective' | 'orthographic'
}

export const WAVELENGTH_COUNT = 16
export const PHASE_COUNT = 16
export const TOTAL_STATES = WAVELENGTH_COUNT * PHASE_COUNT

export const OPERATIONS: Record<OperationType, Operation> = {
  ADD: {
    type: 'ADD',
    name: 'ADD_spectral',
    description: 'Direct additive interference augmenting wavelength parity',
    requiresTwoInputs: true,
  },
  SHIFT: {
    type: 'SHIFT',
    name: 'SHIFT_spectral',
    description: 'Phase modulation resulting in controlled logical escalation',
    requiresTwoInputs: false,
  },
  MAP: {
    type: 'MAP',
    name: 'MAP_spectral',
    description: 'Topological relocation of a state across the routing domain without transformation',
    requiresTwoInputs: false,
  },
  INTERFERE: {
    type: 'INTERFERE',
    name: 'INTERFERE',
    description: 'Forced collision of two spectral states within a dedicated confinement loop, enforcing non-linear derivation',
    requiresTwoInputs: true,
  },
}

export const NODE_TYPES: Record<NodeType, { label: string; color: string }> = {
  interference: { label: 'Interference Node', color: '#ff6b6b' },
  waveguide: { label: 'Waveguide', color: '#4ecdc4' },
  cavity: { label: 'Cavity Loop', color: '#ffe66d' },
  routing: { label: 'Routing Node', color: '#a8e6cf' },
  memory: { label: 'Memory Node', color: '#d4a5ff' },
  input: { label: 'Input Port', color: '#74b9ff' },
  output: { label: 'Output Port', color: '#fd79a8' },
}

export function createSpectralState(lambdaIndex: number, phiIndex: number): SpectralState {
  const clampedLambda = Math.max(0, Math.min(WAVELENGTH_COUNT - 1, lambdaIndex))
  const clampedPhi = Math.max(0, Math.min(PHASE_COUNT - 1, phiIndex))
  return {
    lambdaIndex: clampedLambda,
    phiIndex: clampedPhi,
    index: clampedLambda * PHASE_COUNT + clampedPhi,
  }
}

export function spectralStateFromIndex(index: number): SpectralState {
  const clampedIndex = Math.max(0, Math.min(TOTAL_STATES - 1, index))
  return {
    lambdaIndex: Math.floor(clampedIndex / PHASE_COUNT),
    phiIndex: clampedIndex % PHASE_COUNT,
    index: clampedIndex,
  }
}

export function spectralStatesEqual(a: SpectralState, b: SpectralState): boolean {
  return a.lambdaIndex === b.lambdaIndex && a.phiIndex === b.phiIndex
}

export function getWavelengthColor(lambdaIndex: number): string {
  const hues = [
    0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225
  ]
  return `hsl(${hues[lambdaIndex]}, 100%, 50%)`
}

export function getPhaseIntensity(phiIndex: number): number {
  return 0.3 + (phiIndex / (PHASE_COUNT - 1)) * 0.7
}