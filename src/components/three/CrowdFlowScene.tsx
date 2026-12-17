import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { glowTexture, mulberry32 } from './glowTexture'

const PALETTE = ['#8b7cff', '#7d8dff', '#61a5ff', '#3fc6dc', '#27d9c3', '#a796ff', '#ff6b91']
const SAMPLES = 256

interface FlowData {
  samples: Float32Array[] // per curve: SAMPLES * 3
  curveIdx: Uint16Array
  t: Float32Array
  speed: Float32Array
  offset: Float32Array
  colors: Float32Array
  hubs: THREE.Vector3[]
}

function buildFlows(count: number): FlowData {
  const rand = mulberry32(42)
  const K = 8
  const samples: Float32Array[] = []
  const hubs: THREE.Vector3[] = []
  for (let k = 0; k < K; k++) {
    const pts: THREE.Vector3[] = []
    const z0 = -7 + rand() * 10
    for (let i = 0; i < 6; i++) {
      pts.push(new THREE.Vector3(-12 + i * 4.8 + (rand() - 0.5) * 2, (rand() - 0.5) * 1.6, z0 + (rand() - 0.5) * 6))
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const arr = new Float32Array(SAMPLES * 3)
    for (let s = 0; s < SAMPLES; s++) {
      const p = curve.getPointAt(s / (SAMPLES - 1))
      arr.set([p.x, p.y, p.z], s * 3)
    }
    samples.push(arr)
    hubs.push(curve.getPointAt(0.3 + rand() * 0.1), curve.getPointAt(0.62 + rand() * 0.1))
  }
  const curveIdx = new Uint16Array(count)
  const t = new Float32Array(count)
  const speed = new Float32Array(count)
  const offset = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const c = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const k = Math.floor(rand() * K)
    curveIdx[i] = k
    t[i] = rand()
    speed[i] = 0.012 + rand() * 0.03
    const spread = 0.25 + rand() * rand() * 1.6
    offset.set([(rand() - 0.5) * spread, (rand() - 0.5) * spread * 0.7, (rand() - 0.5) * spread], i * 3)
    c.set(PALETTE[k % PALETTE.length]).lerp(new THREE.Color('#ffffff'), rand() * 0.25)
    colors.set([c.r, c.g, c.b], i * 3)
  }
  return { samples, curveIdx, t, speed, offset, colors, hubs }
}

/** Advances every particle along its flow curve and writes positions in place. */
function stepParticles(data: FlowData, positions: Float32Array, count: number, dt: number) {
  const { samples, curveIdx, t, speed, offset } = data
  for (let i = 0; i < count; i++) {
    let ti = t[i] + speed[i] * dt
    if (ti >= 1) ti -= 1
    t[i] = ti
    const s = samples[curveIdx[i]]
    const f = ti * (SAMPLES - 1)
    const a = Math.floor(f)
    const b = Math.min(a + 1, SAMPLES - 1)
    const w = f - a
    const i3 = i * 3
    positions[i3] = s[a * 3] + (s[b * 3] - s[a * 3]) * w + offset[i3]
    positions[i3 + 1] = s[a * 3 + 1] + (s[b * 3 + 1] - s[a * 3 + 1]) * w + offset[i3 + 1]
    positions[i3 + 2] = s[a * 3 + 2] + (s[b * 3 + 2] - s[a * 3 + 2]) * w + offset[i3 + 2]
  }
}

function Particles({ count, animate }: { count: number; animate: boolean }) {
  const { data, positions } = useMemo(() => {
    const d = buildFlows(count)
    const pos = new Float32Array(count * 3)
    stepParticles(d, pos, count, 0) // initial placement (also the static frame for reduced motion)
    return { data: d, positions: pos }
  }, [count])
  const geom = useRef<THREE.BufferGeometry>(null)

  useFrame((_, dt) => {
    if (!animate) return
    stepParticles(data, positions, count, Math.min(dt, 0.05))
    const attr = geom.current?.getAttribute('position') as THREE.BufferAttribute | undefined
    if (attr) attr.needsUpdate = true
  })

  return (
    <>
      <points>
        <bufferGeometry ref={geom}>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[data.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.22} map={glowTexture()} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>
      <Hubs hubs={data.hubs} animate={animate} />
    </>
  )
}

function Hubs({ hubs, animate }: { hubs: THREE.Vector3[]; animate: boolean }) {
  const mat = useRef<THREE.PointsMaterial>(null)
  const { hubPositions, linePositions } = useMemo(() => {
    const hp = new Float32Array(hubs.length * 3)
    hubs.forEach((h, i) => hp.set([h.x, h.y, h.z], i * 3))
    const lines: number[] = []
    for (let i = 0; i < hubs.length; i++)
      for (let j = i + 1; j < hubs.length; j++)
        if (hubs[i].distanceTo(hubs[j]) < 6.2) lines.push(hubs[i].x, hubs[i].y, hubs[i].z, hubs[j].x, hubs[j].y, hubs[j].z)
    return { hubPositions: hp, linePositions: new Float32Array(lines) }
  }, [hubs])

  useFrame(({ clock }) => {
    if (animate && mat.current) mat.current.size = 0.75 + Math.sin(clock.elapsedTime * 1.8) * 0.18
  })

  return (
    <>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[hubPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial ref={mat} size={0.8} color="#c9c1ff" map={glowTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#8b7cff" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
    </>
  )
}

function Floor() {
  const positions = useMemo(() => {
    const out: number[] = []
    for (let x = -16; x <= 16; x += 0.8) for (let z = -12; z <= 8; z += 0.8) out.push(x, -2.2, z)
    return new Float32Array(out)
  }, [])
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#3a4670" transparent opacity={0.7} depthWrite={false} />
    </points>
  )
}

/** Subtle mouse parallax + slow sway. */
function Rig({ children, animate }: { children: React.ReactNode; animate: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ pointer, clock }) => {
    const g = group.current
    if (!g) return
    const sway = animate ? Math.sin(clock.elapsedTime * 0.15) * 0.12 : 0
    g.rotation.y += (pointer.x * 0.25 + sway - g.rotation.y) * 0.04
    g.rotation.x += (-pointer.y * 0.08 + 0.18 - g.rotation.x) * 0.04
  })
  return <group ref={group}>{children}</group>
}

export default function CrowdFlowScene({ density = 'high', animate = true }: { density?: 'high' | 'low'; animate?: boolean }) {
  const count = density === 'high' ? 1600 : 650
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.4, 13], fov: 50 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      frameloop={animate ? 'always' : 'demand'}
      aria-hidden
    >
      <fog attach="fog" args={['#080b14', 9, 26]} />
      <Rig animate={animate}>
        <Particles count={count} animate={animate} />
        <Floor />
      </Rig>
    </Canvas>
  )
}
