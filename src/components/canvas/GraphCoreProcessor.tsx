'use client'

import React, { useRef, useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { OrbitControls, Html, ContactShadows, Environment } from '@react-three/drei'
import { GraphCoreEngine } from '../../engine/simulation'
import type { ComputationalNode, SignalPropagation, NodeType } from '../../types'

const NODE_COLORS: Record<NodeType, string> = {
  interference: '#ff6b6b',
  waveguide: '#4ecdc4',
  cavity: '#ffe66d',
  routing: '#a8e6cf',
  memory: '#d4a5ff',
  input: '#74b9ff',
  output: '#fd79a8',
}

const NODE_SIZES: Record<NodeType, number> = {
  interference: 0.6,
  waveguide: 0.35,
  cavity: 0.5,
  routing: 0.4,
  memory: 0.7,
  input: 0.5,
  output: 0.5,
}

interface ProcessorProps {
  engine: GraphCoreEngine
  onNodeClick?: (node: ComputationalNode) => void
}

function ProcessorCore({ engine }: ProcessorProps) {
  const nodes = engine.getNodes()
  const signals = engine.getSignals()
  const groupRef = useRef<THREE.Group>(null)

  const nodeMeshes = useMemo(() => {
    const meshes: Map<string, THREE.Mesh> = new Map()
    const geometries: Map<NodeType, THREE.BufferGeometry> = new Map()
    const materials: Map<NodeType, THREE.MeshStandardMaterial> = new Map()

    for (const node of nodes) {
      let geometry = geometries.get(node.type)
      let material = materials.get(node.type)

      if (!geometry) {
        switch (node.type) {
          case 'interference':
            geometry = new THREE.OctahedronGeometry(NODE_SIZES[node.type], 1)
            break
          case 'waveguide':
            geometry = new THREE.CylinderGeometry(0.15, 0.15, 1.5, 8, 1, true)
            break
          case 'cavity':
            geometry = new THREE.TorusGeometry(0.45, 0.12, 8, 16)
            break
          case 'routing':
            geometry = new THREE.IcosahedronGeometry(NODE_SIZES[node.type], 1)
            break
          case 'memory':
            geometry = new THREE.BoxGeometry(0.7, 0.7, 0.7, 2, 2, 2)
            break
          case 'input':
            geometry = new THREE.ConeGeometry(0.4, 0.8, 6)
            break
          case 'output':
            geometry = new THREE.ConeGeometry(0.4, 0.8, 6)
            break
          default:
            geometry = new THREE.SphereGeometry(NODE_SIZES[node.type], 16, 16)
        }
        geometries.set(node.type, geometry)
      }

      if (!material) {
        material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(NODE_COLORS[node.type]),
          metalness: 0.7,
          roughness: 0.3,
          emissive: new THREE.Color(NODE_COLORS[node.type]),
          emissiveIntensity: 0.1,
          transparent: true,
          opacity: 0.9,
        })
        materials.set(node.type, material)
      }

      const mesh = new THREE.Mesh(geometry, material.clone())
      mesh.position.set(...node.position)
      mesh.userData = { nodeId: node.id, nodeType: node.type }
      meshes.set(node.id, mesh)
    }

    return { meshes, geometries, materials }
  }, [nodes])

  useEffect(() => {
    if (groupRef.current) {
      for (const [, mesh] of nodeMeshes.meshes) {
        groupRef.current.add(mesh)
      }
      return () => {
        for (const [, mesh] of nodeMeshes.meshes) {
          groupRef.current?.remove(mesh)
        }
      }
    }
  }, [nodeMeshes])

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime()
    
    for (const [nodeId, mesh] of nodeMeshes.meshes) {
      const node = engine.getNode(nodeId)
      if (!node) continue

      const baseEmissiveIntensity = 0.1
      let emissiveIntensity = baseEmissiveIntensity
      let scale = 1

      switch (node.state) {
        case 'active':
          emissiveIntensity = 0.5 + Math.sin(time * 4) * 0.2
          scale = 1 + Math.sin(time * 6) * 0.05
          break
        case 'processing':
          emissiveIntensity = 0.8 + Math.sin(time * 10) * 0.2
          scale = 1.1 + Math.sin(time * 15) * 0.1
          break
      }

      const material = mesh.material as THREE.MeshStandardMaterial
      material.emissiveIntensity = emissiveIntensity

      if (node.type === 'cavity') {
        mesh.rotation.y += delta * 0.5
        mesh.rotation.x += delta * 0.3
      } else if (node.type === 'interference') {
        mesh.rotation.y += delta * 0.3
        mesh.rotation.z += delta * 0.2
      } else if (node.type === 'waveguide') {
        mesh.rotation.z = Math.PI / 2
      }

      mesh.scale.setScalar(scale)
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02
    }
  })

  return (
    <group ref={groupRef}>
      {Array.from(nodeMeshes.meshes.values()).map((mesh) => (
        <primitive key={mesh.userData.nodeId} object={mesh} />
      ))}
      <ConnectionLines nodes={nodes} />
      <SignalParticles signals={signals} nodes={nodes} />
    </group>
  )
}

function ConnectionLines({ nodes }: { nodes: ComputationalNode[] }) {
  const lineRef = useRef<THREE.LineSegments | null>(null)

  useEffect(() => {
    const positions: number[] = []
    const colors: number[] = []

    for (const node of nodes) {
      for (const connId of node.connections) {
        const targetNode = nodes.find(n => n.id === connId)
        if (targetNode && node.id < targetNode.id) {
          positions.push(...node.position, ...targetNode.position)
          const color = new THREE.Color(0x00ffff)
          colors.push(color.r * 0.1, color.g * 0.1, color.b * 0.1)
          colors.push(color.r * 0.1, color.g * 0.1, color.b * 0.1)
        }
      }
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    })

    const line = new THREE.LineSegments(geometry, material)
    lineRef.current = line

    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [nodes])

  return lineRef.current ? <primitive object={lineRef.current} /> : null
}

function SignalParticles({ signals, nodes }: { signals: SignalPropagation[]; nodes: ComputationalNode[] }) {
  const pointsRef = useRef<THREE.Points | null>(null)

  useFrame(() => {
    if (signals.length === 0) {
      if (pointsRef.current) {
        const geometry = pointsRef.current.geometry as THREE.BufferGeometry
        geometry.setAttribute('position', new THREE.Float32BufferAttribute([], 3))
        geometry.setAttribute('color', new THREE.Float32BufferAttribute([], 3))
        geometry.setAttribute('size', new THREE.Float32BufferAttribute([], 1))
      }
      return
    }

    const positions: number[] = []
    const colors: number[] = []
    const sizes: number[] = []

    for (const signal of signals) {
      const sourceNode = nodes.find(n => n.id === signal.sourceNodeId)
      const targetNode = nodes.find(n => n.id === signal.targetNodeId)

      if (!sourceNode || !targetNode) continue

      const progress = signal.progress
      const particleCount = 5
      for (let i = 0; i < particleCount; i++) {
        const offset = (i - particleCount / 2) * 0.1
        const t = Math.min(1, Math.max(0, progress + offset))
        const px = THREE.MathUtils.lerp(sourceNode.position[0], targetNode.position[0], t)
        const py = THREE.MathUtils.lerp(sourceNode.position[1], targetNode.position[1], t)
        const pz = THREE.MathUtils.lerp(sourceNode.position[2], targetNode.position[2], t)
        
        positions.push(px, py, pz)
        
        const color = new THREE.Color(signal.color)
        colors.push(color.r, color.g, color.b)
        
        const size = 0.15 * (1 - Math.abs(t - 0.5) * 2)
        sizes.push(size)
      }
    }

    if (pointsRef.current) {
      const geometry = pointsRef.current.geometry as THREE.BufferGeometry
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1))
      geometry.attributes.position.needsUpdate = true
      geometry.attributes.color.needsUpdate = true
      geometry.attributes.size.needsUpdate = true
    }
  })

  const geometryRef = useRef<THREE.BufferGeometry>(null)

  useEffect(() => {
    geometryRef.current = new THREE.BufferGeometry()
    geometryRef.current.setAttribute('position', new THREE.BufferAttribute(new Float32Array(), 3))
    geometryRef.current.setAttribute('color', new THREE.BufferAttribute(new Float32Array(), 3))
    geometryRef.current.setAttribute('size', new THREE.BufferAttribute(new Float32Array(), 1))
  }, [])

  return (
    <points ref={pointsRef} geometry={geometryRef.current!}>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function SubstrateLayer() {
  const meshRef = useRef<THREE.Mesh | null>(null)

  useEffect(() => {
    const geometry = new THREE.PlaneGeometry(30, 15, 60, 30)
    const material = new THREE.MeshStandardMaterial({
      color: 0x05080e,
      metalness: 0.9,
      roughness: 0.1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    })

    const positions = geometry.attributes.position.array
    for (let i = 0; i < positions.length; i += 3) {
      positions[i + 2] += (Math.random() - 0.5) * 0.02
    }
    geometry.attributes.position.needsUpdate = true
    geometry.computeVertexNormals()

    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = -0.5
    meshRef.current = mesh

    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [])

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime()
      const material = meshRef.current.material as THREE.MeshStandardMaterial
      material.opacity = 0.2 + Math.sin(time * 0.5) * 0.05
    }
  })

  return meshRef.current ? <primitive object={meshRef.current} /> : null
}

function GrapheneLattice() {
  const latticeRef = useRef<THREE.Group | null>(null)

  useEffect(() => {
    const group = new THREE.Group()
    const hexGeometry = new THREE.RingGeometry(0.08, 0.12, 6)
    const hexMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    const spacing = 0.4
    const width = 30
    const depth = 15

    for (let x = -width / 2; x < width / 2; x += spacing) {
      for (let z = -depth / 2; z < depth / 2; z += spacing) {
        const offsetX = (z / spacing) % 2 === 0 ? 0 : spacing / 2
        const mesh = new THREE.Mesh(hexGeometry, hexMaterial)
        mesh.position.set(x + offsetX, -0.45, z)
        mesh.rotation.x = -Math.PI / 2
        mesh.rotation.z = Math.random() * Math.PI / 3
        group.add(mesh)
      }
    }

    latticeRef.current = group

    return () => {
      hexGeometry.dispose()
      hexMaterial.dispose()
    }
  }, [])

  useFrame((state) => {
    if (latticeRef.current) {
      const time = state.clock.getElapsedTime()
      latticeRef.current.children.forEach((mesh, i) => {
        if (mesh instanceof THREE.Mesh) {
          const material = mesh.material as THREE.MeshBasicMaterial
          material.opacity = 0.03 + Math.sin(time + i * 0.1) * 0.02
        }
      })
    }
  })

  return latticeRef.current ? <primitive object={latticeRef.current} /> : null
}

function WaveguideTubes({ nodes }: { nodes: ComputationalNode[] }) {
  const tubesRef = useRef<THREE.Group | null>(null)

  useEffect(() => {
    const group = new THREE.Group()
    const curveMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      metalness: 0.5,
      roughness: 0.3,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    })

    for (const node of nodes) {
      if (node.type !== 'waveguide') continue

      for (const connId of node.connections) {
        const targetNode = nodes.find(n => n.id === connId)
        if (!targetNode || node.id > targetNode.id) continue

        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(...node.position),
          new THREE.Vector3(
            (node.position[0] + targetNode.position[0]) / 2,
            Math.max(node.position[1], targetNode.position[1]) + 1,
            (node.position[2] + targetNode.position[2]) / 2
          ),
          new THREE.Vector3(...targetNode.position),
        ])

        const tubeGeometry = new THREE.TubeGeometry(curve, 20, 0.05, 8, false)
        const tube = new THREE.Mesh(tubeGeometry, curveMaterial.clone())
        group.add(tube)
      }
    }

    tubesRef.current = group

    return () => {
      curveMaterial.dispose()
    }
  }, [nodes])

  useFrame((state) => {
    if (tubesRef.current) {
      const time = state.clock.getElapsedTime()
      tubesRef.current.children.forEach((tube, i) => {
        if (tube instanceof THREE.Mesh && tube.material instanceof THREE.MeshStandardMaterial) {
          tube.material.opacity = 0.05 + Math.sin(time * 2 + i) * 0.03
          tube.material.emissiveIntensity = 0.1 + Math.sin(time * 3 + i) * 0.05
        }
      })
    }
  })

  return tubesRef.current ? <primitive object={tubesRef.current} /> : null
}

function InterferenceField({ nodes }: { nodes: ComputationalNode[] }) {
  const fieldRef = useRef<THREE.Mesh | null>(null)

  useEffect(() => {
    const interferenceNode = nodes.find(n => n.type === 'interference')
    if (!interferenceNode) return

    const geometry = new THREE.SphereGeometry(1.5, 32, 32)
    const material = new THREE.MeshBasicMaterial({
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      side: THREE.BackSide,
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...interferenceNode.position)
    fieldRef.current = mesh

    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [nodes])

  useFrame((state) => {
    if (fieldRef.current) {
      const time = state.clock.getElapsedTime()
      fieldRef.current.scale.setScalar(1 + Math.sin(time * 2) * 0.2)
      const material = fieldRef.current.material as THREE.MeshBasicMaterial
      material.opacity = 0.03 + Math.sin(time * 3) * 0.02
      fieldRef.current.rotation.y += 0.001
    }
  })

  return fieldRef.current ? <primitive object={fieldRef.current} /> : null
}

export function GraphCoreCanvas({ engine }: ProcessorProps) {
  const { gl } = useThree()

  useEffect(() => {
    engine.setUpdateCallback(() => {})
    engine.start()
    return () => engine.pause()
  }, [engine])

  return (
    <Canvas
      gl={gl}
      camera={{ position: [0, 8, 15], fov: 45 }}
      style={{ width: '100%', height: '100%', display: 'block' }}
      onCreated={({ gl: renderer }) => {
        renderer.setClearColor(0x05080e, 1)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1
      }}
    >
      <Environment
        background={false}
        preset="city"
        files={[]}
      >
        <directionalLight position={[10, 20, 10]} intensity={2} color="#ffffff" />
        <directionalLight position={[-10, 15, -10]} intensity={1} color="#00ffff" />
        <ambientLight intensity={0.3} color="#1a1a2e" />
        <pointLight position={[0, 5, 0]} intensity={1} color="#ff6b6b" distance={30} decay={2} />
      </Environment>

      <SubstrateLayer />
      <GrapheneLattice />
      <WaveguideTubes nodes={engine.getNodes()} />
      <InterferenceField nodes={engine.getNodes()} />
      <ProcessorCore engine={engine} />
      <ContactShadows opacity={0.3} scale={20} blur={2} far={20} />
    </Canvas>
  )
}

export function GraphCoreView({ engine }: ProcessorProps) {
  return (
    <div className="canvas-container relative w-full h-full">
      <GraphCoreCanvas engine={engine} />
      <CameraControlsOverlay engine={engine} />
    </div>
  )
}

function CameraControlsOverlay({ engine }: { engine: GraphCoreEngine }) {
  const { camera } = useThree()
  const [viewMode, setViewMode] = React.useState<'perspective' | 'orthographic'>('perspective')

  const setCameraView = (position: [number, number, number], target: [number, number, number] = [0, 0, 2]) => {
    camera.position.lerp(new THREE.Vector3(...position), 0.1)
    camera.lookAt(...target)
  }

  return (
    <Html fullscreen>
      <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
        <button
          className="btn btn-secondary px-3 py-2"
          onClick={() => setCameraView([0, 12, 0], [0, 0, 2])}
          title="Top View"
          aria-label="Top View"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M12 8v8M8 12h8" />
          </svg>
        </button>
        <button
          className="btn btn-secondary px-3 py-2"
          onClick={() => setCameraView([15, 3, 0], [0, 0, 2])}
          title="Side View"
          aria-label="Side View"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M8 12h8M12 8v8" />
          </svg>
        </button>
        <button
          className="btn btn-secondary px-3 py-2"
          onClick={() => setCameraView([10, 8, 10], [0, 0, 2])}
          title="Angle View"
          aria-label="Angle View"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        </button>
        <button
          className="btn btn-secondary px-3 py-2"
          onClick={() => setCameraView([0, 8, 15], [0, 0, 2])}
          title="Reset View"
          aria-label="Reset View"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 3v5h5" />
          </svg>
        </button>
      </div>
    </Html>
  )
}