'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Interactive network sphere for the homepage hero.
// Loaded lazily (see hero-globe.jsx); never rendered for reduced motion, touch screens or no WebGL.

const R = 2
const CYAN = new THREE.Color('#00E5FF')
const VIOLET = new THREE.Color('#8B5CF6')

// Even spread of points over a sphere (Fibonacci lattice).
function fibonacciSphere(n, r) {
  const pts = []
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const t = g * i
    pts.push(new THREE.Vector3(Math.cos(t) * rad * r, y * r, Math.sin(t) * rad * r))
  }
  return pts
}

// Small seeded RNG so the network is the same on every visit.
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.25, 'rgba(255,255,255,0.65)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function Network({ pointer }) {
  const group = useRef()
  const packets = useRef()
  const tex = useMemo(glowTexture, [])

  const { dots, nodes, arcs, packetData } = useMemo(() => {
    const rand = rng(7)
    // Surface dots
    const surf = fibonacciSphere(1600, R)
    const dots = new Float32Array(surf.length * 3)
    surf.forEach((p, i) => p.toArray(dots, i * 3))

    // Glowing nodes
    const pool = fibonacciSphere(220, R * 1.005)
    const nodeVecs = Array.from({ length: 28 }, () => pool[Math.floor(rand() * pool.length)])
    const nodes = new Float32Array(nodeVecs.length * 3)
    const nodeCol = new Float32Array(nodeVecs.length * 3)
    nodeVecs.forEach((p, i) => {
      p.toArray(nodes, i * 3)
      ;(rand() > 0.7 ? VIOLET : CYAN).toArray(nodeCol, i * 3)
    })

    // Arcs between node pairs, lifted above the surface
    const arcs = []
    for (let i = 0; i < 22; i++) {
      const a = nodeVecs[Math.floor(rand() * nodeVecs.length)]
      const b = nodeVecs[Math.floor(rand() * nodeVecs.length)]
      if (a === b || a.distanceTo(b) < 0.8) continue
      const mid = a.clone().add(b).multiplyScalar(0.5)
      mid.setLength(R + a.distanceTo(b) * 0.38)
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
      arcs.push({ curve, points: curve.getPoints(48), color: rand() > 0.75 ? VIOLET : CYAN })
    }
    const packetData = arcs.map((_, i) => ({ arc: i, t: rand(), speed: 0.12 + rand() * 0.18 }))
    return { dots, nodes: { pos: nodes, col: nodeCol }, arcs, packetData }
  }, [])

  const packetPos = useMemo(() => new Float32Array(packetData.length * 3), [packetData])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    // Slow spin plus a gentle lean toward the pointer (eased).
    g.rotation.y += delta * 0.06
    const tx = pointer.current.y * 0.25
    const ty = pointer.current.x * 0.35
    g.rotation.x += (tx - g.rotation.x) * 0.04
    g.position.x += (ty * 0.4 - g.position.x) * 0.04

    packetData.forEach((p, i) => {
      p.t = (p.t + delta * p.speed) % 1
      arcs[p.arc].curve.getPoint(p.t, tmp)
      tmp.toArray(packetPos, i * 3)
    })
    if (packets.current) packets.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <group ref={group} rotation={[0.35, 0, 0.12]}>
      {/* Dark core hides the far side so the sphere reads as solid */}
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 64]} />
        <meshBasicMaterial color="#081229" transparent opacity={0.92} />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={dots.length / 3} array={dots} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.022} color="#7FA3D6" transparent opacity={0.85} sizeAttenuation depthWrite={false} />
      </points>

      {arcs.map((a, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={a.points.length} array={new Float32Array(a.points.flatMap((p) => [p.x, p.y, p.z]))} itemSize={3} />
          </bufferGeometry>
          <lineBasicMaterial color={a.color} transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
        </line>
      ))}

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={nodes.pos.length / 3} array={nodes.pos} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={nodes.col.length / 3} array={nodes.col} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.16} map={tex} vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
      </points>

      <points ref={packets}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={packetPos.length / 3} array={packetPos} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.09} map={tex} color="#BFF9FF" transparent blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
      </points>

      <Atmosphere />
    </group>
  )
}

// Fresnel rim glow: cyan fading to violet.
function Atmosphere() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { c1: { value: CYAN }, c2: { value: VIOLET } },
        vertexShader: `varying vec3 vN; varying vec3 vP;
          void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform vec3 c1; uniform vec3 c2; varying vec3 vN; varying vec3 vP;
          void main(){ float f = pow(1.0 - abs(dot(normalize(-vP), vN)), 3.0); vec3 c = mix(c1, c2, clamp(vN.y*0.5+0.5,0.0,1.0)); gl_FragColor = vec4(c, f*0.55); }`,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  )
  return (
    <mesh material={mat} scale={1.18}>
      <sphereGeometry args={[R, 64, 64]} />
    </mesh>
  )
}

export default function HeroGlobe3D({ onReady }) {
  const pointer = useRef({ x: 0, y: 0 })
  const host = useRef(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    // Stop rendering when the hero is off screen.
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    if (host.current) io.observe(host.current)
    return () => { window.removeEventListener('pointermove', onMove); io.disconnect() }
  }, [])

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7.6], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => onReady?.()}
        aria-hidden="true"
      >
        <Network pointer={pointer} />
      </Canvas>
    </div>
  )
}
