'use client'

import { useLayoutEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { AccountantCharacter } from './accountant-character'
import { AccountantDesk } from './accountant-desk'
import { AccountantSafe } from './accountant-safe'
import { readAccountantPalette } from './accountant-palette'

type AccountantSceneProps = {
  animate: boolean
}

function CameraLook() {
  const { camera } = useThree()

  useLayoutEffect(() => {
    camera.position.set(2.55, 1.72, 1.85)
    camera.lookAt(0.04, 0.42, 0.04)
    camera.updateProjectionMatrix()
  }, [camera])

  return null
}

function Diorama({ animate }: { animate: boolean }) {
  const palette = useMemo(() => readAccountantPalette(), [])

  return (
    <>
      <CameraLook />
      <ambientLight intensity={0.82} />
      <hemisphereLight
        args={[palette.cream, palette.peachMuted, 0.42]}
      />
      <directionalLight
        position={[2.4, 3.6, 2.2]}
        intensity={1.05}
      />
      <directionalLight position={[-1.6, 1.8, 1.4]} intensity={0.28} />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[1.28, 28]} />
        <meshStandardMaterial color={palette.mutedFill} roughness={0.9} />
      </mesh>

      <AccountantSafe palette={palette} />
      <AccountantCharacter palette={palette} animate={animate} />
      <AccountantDesk palette={palette} />

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.28}
        scale={3.2}
        blur={2.4}
        far={1.4}
        color={palette.warmBrown}
      />
    </>
  )
}

export default function AccountantScene({ animate }: AccountantSceneProps) {
  return (
    <Canvas
      orthographic
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      }}
      camera={{
        position: [2.55, 1.72, 1.85],
        zoom: 112,
        near: 0.1,
        far: 20,
      }}
      frameloop="always"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <Diorama animate={animate} />
    </Canvas>
  )
}
