'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import type { Group, PerspectiveCamera as PerspectiveCameraImpl } from 'three'
import { CorgiModel } from './corgi-model'
import { PoodleModel } from './poodle-model'
import { readPetPalette, type PetKind, type PetPalette } from './pet-palette'

type PetPortraitSceneProps = {
  pet: PetKind
  animate: boolean
}

function PortraitCamera() {
  const size = useThree((state) => state.size)
  const invalidate = useThree((state) => state.invalidate)
  const cameraRef = useRef<PerspectiveCameraImpl>(null)

  useFrame(() => {
    const perspective = cameraRef.current
    if (!perspective) return
    const compact = size.width < 140
    const roomy = size.width >= 200
    perspective.fov = compact ? 30 : 28
    const lookY = compact ? 0.7 : 0.78
    perspective.position.set(0.12, lookY + 0.04, compact ? 4.75 : roomy ? 4.25 : 4.5)
    perspective.aspect = size.width / Math.max(size.height, 1)
    perspective.near = 0.1
    perspective.far = 30
    perspective.lookAt(0, lookY, 0)
    perspective.updateProjectionMatrix()
  })

  useLayoutEffect(() => {
    invalidate()
  }, [invalidate, size.height, size.width])

  return (
    <PerspectiveCamera ref={cameraRef} makeDefault fov={28} near={0.1} far={30} />
  )
}

function Refresh({ pet, animate }: PetPortraitSceneProps) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    invalidate()
  }, [animate, invalidate, pet])

  return null
}

function Sway({
  animate,
  yaw,
  children,
}: {
  animate: boolean
  yaw: number
  children: ReactNode
}) {
  const ref = useRef<Group>(null)

  useFrame(({ clock }) => {
    const group = ref.current
    if (!group || !animate) return
    const t = clock.elapsedTime
    group.rotation.y = yaw + Math.sin(t * 0.5) * 0.05
    group.position.y = Math.sin(t * 1.15) * 0.016
  })

  return (
    <group ref={ref} rotation={[0, yaw, 0]}>
      {children}
    </group>
  )
}

function Stage({
  pet,
  animate,
  palette,
}: PetPortraitSceneProps & { palette: PetPalette }) {
  const width = useThree((state) => state.size.width)
  const scale = (width < 140 ? 0.9 : width < 200 ? 0.96 : 1) * (pet === 'corgi' ? 1 : 0.9)
  const yaw = pet === 'corgi' ? 0.32 : -0.26

  return (
    <>
      <PortraitCamera />
      <Refresh pet={pet} animate={animate} />
      <ambientLight intensity={0.92} />
      <hemisphereLight args={[palette.white, palette.shadow, 0.4]} />
      <directionalLight position={[1.5, 2.6, 2.1]} intensity={1.1} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.04]}>
        <circleGeometry args={[0.78, 6]} />
        <meshStandardMaterial color={palette.shadow} flatShading />
      </mesh>

      <group scale={scale}>
        <Sway animate={animate} yaw={yaw}>
          {pet === 'corgi' ? (
            <CorgiModel palette={palette} animate={animate} />
          ) : (
            <PoodleModel palette={palette} animate={animate} />
          )}
        </Sway>
      </group>
    </>
  )
}

export default function PetPortraitScene({ pet, animate }: PetPortraitSceneProps) {
  const palette = useMemo(() => readPetPalette(), [])

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      }}
      camera={{ position: [0.1, 0.86, 3.9], fov: 30, near: 0.1, far: 30 }}
      frameloop={animate ? 'always' : 'demand'}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <Stage pet={pet} animate={animate} palette={palette} />
    </Canvas>
  )
}
