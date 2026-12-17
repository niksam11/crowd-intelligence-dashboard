import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { glowTexture, mulberry32 } from './glowTexture'

export interface ZoneVisual {
  id: string
  occupancy: number | null
  color: string
}

const MAX_PER_ZONE = 260

/** One zone: a glowing column whose height tracks live occupancy, with an orbiting swarm of "people". */
function ZoneColumn({ zone, x, maxOcc, animate }: { zone: ZoneVisual; x: number; maxOcc: number; animate: boolean }) {
  const column = useRef<THREE.Mesh>(null)
  const swarmGeom = useRef<THREE.BufferGeometry>(null)
  const ring = useRef<THREE.Mesh>(null)
  const lastOcc = useRef<number | null>(null)
  const pulse = useRef(0)

  const swarm = useMemo(() => {
    const rand = mulberry32(x * 1000 + 7)
    const angle = new Float32Array(MAX_PER_ZONE)
    const radius = new Float32Array(MAX_PER_ZONE)
    const height = new Float32Array(MAX_PER_ZONE)
    const speed = new Float32Array(MAX_PER_ZONE)
    for (let i = 0; i < MAX_PER_ZONE; i++) {
      angle[i] = rand() * Math.PI * 2
      radius[i] = 0.85 + rand() * 1.35
      height[i] = rand()
      speed[i] = (0.15 + rand() * 0.45) * (rand() > 0.5 ? 1 : -1)
    }
    return { angle, radius, height, speed, positions: new Float32Array(MAX_PER_ZONE * 3) }
  }, [x])

  const color = useMemo(() => new THREE.Color(zone.color), [zone.color])
  const target = zone.occupancy == null ? 0.05 : Math.max(0.12, zone.occupancy / maxOcc)

  useFrame(({ clock }, dt) => {
    const step = animate ? Math.min(dt, 0.05) : 1
    const col = column.current
    if (col) {
      const h = THREE.MathUtils.lerp(col.scale.y, target * 4, animate ? 0.06 : 1)
      col.scale.y = h
      col.position.y = h / 2 - 1.5
    }
    if (zone.occupancy !== lastOcc.current) {
      if (lastOcc.current !== null) pulse.current = 1
      lastOcc.current = zone.occupancy
    }
    if (ring.current) {
      pulse.current = Math.max(0, pulse.current - step * 1.2)
      const s = 1 + (1 - pulse.current) * 1.4
      ring.current.scale.set(s, s, s)
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = pulse.current * 0.6
    }
    const count = zone.occupancy == null ? 0 : Math.min(MAX_PER_ZONE, Math.round(zone.occupancy * 2))
    const { angle, radius, height, speed, positions } = swarm
    const colH = (col?.scale.y ?? 1) + 0.4
    for (let i = 0; i < count; i++) {
      if (animate) angle[i] += speed[i] * step
      positions[i * 3] = Math.cos(angle[i]) * radius[i]
      positions[i * 3 + 1] = -1.5 + height[i] * colH + Math.sin(clock.elapsedTime * 0.8 + i) * (animate ? 0.05 : 0)
      positions[i * 3 + 2] = Math.sin(angle[i]) * radius[i]
    }
    const g = swarmGeom.current
    if (g) {
      g.setDrawRange(0, count)
      ;(g.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true
    }
  })

  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, -1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.3, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.08} depthWrite={false} />
      </mesh>
      <mesh position={[0, -1.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.25, 2.32, 96]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <mesh ref={ring} position={[0, -1.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.0, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={column} position={[0, -1.3, 0]} scale={[1, 0.2, 1]}>
        <cylinderGeometry args={[0.5, 0.62, 1, 40, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </mesh>
      <points>
        <bufferGeometry ref={swarmGeom}>
          <bufferAttribute attach="attributes-position" args={[swarm.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.3} color={color} map={glowTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  )
}

function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ pointer }) => {
    if (!g.current) return
    g.current.rotation.y += (pointer.x * 0.3 - g.current.rotation.y) * 0.05
    g.current.rotation.x += (-pointer.y * 0.08 - g.current.rotation.x) * 0.05
  })
  return <group ref={g}>{children}</group>
}

export default function ZonePulseScene({ zones, animate = true }: { zones: ZoneVisual[]; animate?: boolean }) {
  const maxOcc = Math.max(10, ...zones.map((z) => z.occupancy ?? 0)) * 1.15
  const spacing = 5.2
  const offset = ((zones.length - 1) * spacing) / 2
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 2.6, 9.6], fov: 48 }} gl={{ antialias: true, alpha: true }} frameloop={animate ? 'always' : 'demand'} aria-hidden>
      <fog attach="fog" args={['#080b14', 10, 24]} />
      <Rig>
        {zones.map((z, i) => (
          <ZoneColumn key={z.id} zone={z} x={i * spacing - offset} maxOcc={maxOcc} animate={animate} />
        ))}
        <gridHelper args={[30, 30, '#27324f', '#161e33']} position={[0, -1.55, 0]} />
      </Rig>
    </Canvas>
  )
}
