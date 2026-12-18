'use client'

import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import type { PetPalette } from './pet-palette'
import { LowPoly, LowPolyCone, LowPolyLeg } from './pet-lowpoly'

type CorgiModelProps = {
  palette: PetPalette
  animate: boolean
}

export function CorgiModel({ palette, animate }: CorgiModelProps) {
  const leftEarRef = useRef<Group>(null)
  const rightEarRef = useRef<Group>(null)

  useLayoutEffect(() => {
    if (animate) return
    if (leftEarRef.current) leftEarRef.current.rotation.z = 0.22
    if (rightEarRef.current) rightEarRef.current.rotation.z = -0.22
  }, [animate])

  useFrame(({ clock }) => {
    if (!animate || !leftEarRef.current || !rightEarRef.current) return
    const wag = Math.sin(clock.elapsedTime * 1.5) * 0.06
    leftEarRef.current.rotation.z = 0.22 + wag
    rightEarRef.current.rotation.z = -0.22 - wag
  })

  return (
    <group>
      <LowPoly
        color={palette.corgiGold}
        position={[0, 0.38, 0]}
        scale={[1.2, 0.62, 0.82]}
        radius={0.4}
      />
      <LowPoly
        color={palette.white}
        position={[0, 0.32, 0.26]}
        scale={[0.72, 0.5, 0.48]}
        radius={0.26}
      />
      <LowPoly
        color={palette.corgiGold}
        position={[0, 0.84, 0.2]}
        scale={[1.08, 0.98, 0.96]}
        radius={0.34}
      />
      <LowPoly
        color={palette.white}
        position={[0, 0.98, 0.38]}
        scale={[0.34, 0.5, 0.22]}
        radius={0.2}
      />
      <LowPoly
        color={palette.white}
        position={[0, 0.7, 0.48]}
        scale={[0.9, 0.62, 0.72]}
        radius={0.15}
      />

      <group ref={leftEarRef} position={[-0.22, 1.08, 0.1]} rotation={[0, 0, 0.22]}>
        <LowPolyCone
          color={palette.corgiDeep}
          position={[0, 0.22, 0]}
          rotation={[0.12, 0, 0]}
          radius={0.13}
          height={0.46}
        />
        <LowPolyCone
          color={palette.blush}
          position={[0.03, 0.16, 0.04]}
          radius={0.06}
          height={0.24}
        />
      </group>
      <group ref={rightEarRef} position={[0.22, 1.08, 0.1]} rotation={[0, 0, -0.22]}>
        <LowPolyCone
          color={palette.corgiDeep}
          position={[0, 0.22, 0]}
          rotation={[0.12, 0, 0]}
          radius={0.13}
          height={0.46}
        />
        <LowPolyCone
          color={palette.blush}
          position={[-0.03, 0.16, 0.04]}
          radius={0.06}
          height={0.24}
        />
      </group>

      <LowPolyLeg
        color={palette.corgiGold}
        position={[-0.18, 0.1, 0.18]}
        height={0.2}
        radius={0.07}
      />
      <LowPolyLeg
        color={palette.corgiGold}
        position={[0.18, 0.1, 0.18]}
        height={0.2}
        radius={0.07}
      />
      <LowPolyLeg
        color={palette.corgiGold}
        position={[-0.2, 0.09, -0.2]}
        height={0.18}
        radius={0.065}
      />
      <LowPolyLeg
        color={palette.corgiGold}
        position={[0.2, 0.09, -0.2]}
        height={0.18}
        radius={0.065}
      />
      <LowPoly color={palette.white} position={[-0.18, 0.02, 0.22]} radius={0.055} />
      <LowPoly color={palette.white} position={[0.18, 0.02, 0.22]} radius={0.055} />

      <LowPolyCone
        color={palette.corgiDeep}
        position={[0, 0.46, -0.42]}
        rotation={[0.7, 0, 0]}
        radius={0.07}
        height={0.22}
      />

      <LowPoly color={palette.eye} position={[-0.1, 0.9, 0.48]} radius={0.045} />
      <LowPoly color={palette.eye} position={[0.1, 0.9, 0.48]} radius={0.045} />
      <LowPoly color={palette.white} position={[-0.08, 0.93, 0.51]} radius={0.016} />
      <LowPoly color={palette.white} position={[0.12, 0.93, 0.51]} radius={0.016} />
      <LowPoly color={palette.nose} position={[0, 0.74, 0.62]} radius={0.04} />
      <LowPoly color={palette.blush} position={[-0.16, 0.78, 0.4]} radius={0.045} />
      <LowPoly color={palette.blush} position={[0.16, 0.78, 0.4]} radius={0.045} />
      <mesh position={[0, 0.64, 0.6]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.07, 0.016, 0.016]} />
        <meshStandardMaterial color={palette.nose} flatShading roughness={0.8} />
      </mesh>
    </group>
  )
}
