'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { PetPalette } from './pet-palette'
import { LowPoly, LowPolyLeg } from './pet-lowpoly'

type PoodleModelProps = {
  palette: PetPalette
  animate: boolean
}

export function PoodleModel({ palette, animate }: PoodleModelProps) {
  const tailRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!animate || !tailRef.current) return
    tailRef.current.rotation.y = Math.sin(clock.elapsedTime * 1.35) * 0.18
  })

  return (
    <group>
      <LowPoly
        color={palette.poodle}
        position={[0, 0.48, 0]}
        scale={[0.95, 0.82, 0.86]}
        radius={0.36}
      />
      <LowPoly color={palette.poodleLight} position={[0, 0.5, 0.22]} radius={0.22} />
      <LowPoly color={palette.poodleDeep} position={[-0.24, 0.5, 0]} radius={0.18} />
      <LowPoly color={palette.poodleDeep} position={[0.24, 0.5, 0]} radius={0.18} />
      <LowPoly color={palette.poodle} position={[0, 0.62, -0.16]} radius={0.2} />
      <LowPoly color={palette.poodleLight} position={[0, 0.34, 0.12]} radius={0.16} />

      <LowPoly
        color={palette.poodle}
        position={[0, 1.02, 0.12]}
        scale={[1.05, 1, 0.96]}
        radius={0.32}
      />
      <LowPoly color={palette.poodleLight} position={[-0.16, 0.98, 0.24]} radius={0.12} />
      <LowPoly color={palette.poodleLight} position={[0.16, 0.98, 0.24]} radius={0.12} />
      <LowPoly color={palette.poodleDeep} position={[0, 1.26, 0.04]} radius={0.13} />
      <LowPoly color={palette.poodle} position={[-0.1, 1.18, 0.08]} radius={0.08} />
      <LowPoly color={palette.poodle} position={[0.1, 1.18, 0.06]} radius={0.08} />

      <group position={[-0.26, 0.9, 0.08]} rotation={[0.35, 0, 1.15]}>
        <LowPoly
          color={palette.poodleDeep}
          position={[0, -0.16, 0]}
          scale={[0.62, 1.15, 0.5]}
          radius={0.16}
        />
        <LowPoly color={palette.poodle} position={[0, -0.34, 0.02]} radius={0.11} />
      </group>
      <group position={[0.26, 0.9, 0.08]} rotation={[0.35, 0, -1.15]}>
        <LowPoly
          color={palette.poodleDeep}
          position={[0, -0.16, 0]}
          scale={[0.62, 1.15, 0.5]}
          radius={0.16}
        />
        <LowPoly color={palette.poodle} position={[0, -0.34, 0.02]} radius={0.11} />
      </group>

      <LowPoly
        color={palette.poodleLight}
        position={[0, 0.9, 0.4]}
        scale={[0.7, 0.55, 0.6]}
        radius={0.12}
      />

      <LowPolyLeg color={palette.poodleDeep} position={[-0.16, 0.18, 0.14]} height={0.26} radius={0.035} />
      <LowPolyLeg color={palette.poodleDeep} position={[0.16, 0.18, 0.14]} height={0.26} radius={0.035} />
      <LowPolyLeg color={palette.poodleDeep} position={[-0.16, 0.16, -0.16]} height={0.24} radius={0.032} />
      <LowPolyLeg color={palette.poodleDeep} position={[0.16, 0.16, -0.16]} height={0.24} radius={0.032} />
      <LowPoly color={palette.poodle} position={[-0.16, 0.07, 0.16]} radius={0.08} />
      <LowPoly color={palette.poodle} position={[0.16, 0.07, 0.16]} radius={0.08} />
      <LowPoly color={palette.poodleLight} position={[-0.16, 0.06, -0.16]} radius={0.075} />
      <LowPoly color={palette.poodleLight} position={[0.16, 0.06, -0.16]} radius={0.075} />

      <group ref={tailRef} position={[0, 0.62, -0.28]}>
        <LowPoly color={palette.poodleDeep} position={[0, 0.08, -0.16]} radius={0.13} />
      </group>

      <LowPoly color={palette.eye} position={[-0.09, 1.06, 0.4]} radius={0.04} />
      <LowPoly color={palette.eye} position={[0.09, 1.06, 0.4]} radius={0.04} />
      <LowPoly color={palette.white} position={[-0.075, 1.08, 0.43]} radius={0.014} />
      <LowPoly color={palette.white} position={[0.105, 1.08, 0.43]} radius={0.014} />
      <LowPoly color={palette.nose} position={[0, 0.9, 0.52]} radius={0.032} />
      <LowPoly color={palette.blush} position={[-0.14, 0.96, 0.32]} radius={0.04} />
      <LowPoly color={palette.blush} position={[0.14, 0.96, 0.32]} radius={0.04} />
      <mesh position={[0, 0.84, 0.5]}>
        <boxGeometry args={[0.05, 0.014, 0.014]} />
        <meshStandardMaterial color={palette.nose} flatShading roughness={0.8} />
      </mesh>
    </group>
  )
}
