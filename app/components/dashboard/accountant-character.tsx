'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import type { Group } from 'three'
import type { AccountantPalette } from './accountant-palette'

type AccountantCharacterProps = {
  palette: AccountantPalette
  animate: boolean
}

const CYCLE = 14

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lookUpAmount(t: number) {
  if (t < 7.8) return 0
  if (t < 9.2) return smoothstep(7.8, 9.2, t)
  if (t < 10.6) return 1
  if (t < 12) return 1 - smoothstep(10.6, 12, t)
  return 0
}

function typingAmount(t: number) {
  if (t >= 7 && t < 12.15) return 0
  if (t >= 3.15 && t < 4.05) return 0
  if (t >= 6.55 && t < 7) return 1 - smoothstep(6.55, 7, t)
  if (t >= 12.15 && t < 12.7) return smoothstep(12.15, 12.7, t)
  if (t >= 2.85 && t < 3.15) return 1 - smoothstep(2.85, 3.15, t)
  if (t >= 4.05 && t < 4.4) return smoothstep(4.05, 4.4, t)
  return 1
}

export function AccountantCharacter({
  palette,
  animate,
}: AccountantCharacterProps) {
  const headRef = useRef<Group>(null)
  const leftHandRef = useRef<Group>(null)
  const rightHandRef = useRef<Group>(null)
  const leftArmRef = useRef<Group>(null)
  const rightArmRef = useRef<Group>(null)
  const typeAmpRef = useRef(animate ? 1 : 0)

  useFrame(({ clock }, delta) => {
    const head = headRef.current
    const leftHand = leftHandRef.current
    const rightHand = rightHandRef.current
    const leftArm = leftArmRef.current
    const rightArm = rightArmRef.current
    if (!head || !leftHand || !rightHand || !leftArm || !rightArm) return

    if (!animate) {
      head.rotation.x = -0.18
      head.rotation.y = 0.08
      leftHand.position.y = 0
      rightHand.position.y = 0
      leftArm.rotation.x = 0.12
      rightArm.rotation.x = 0.12
      return
    }

    const t = clock.elapsedTime % CYCLE
    const look = lookUpAmount(t)
    const targetType = typingAmount(t)
    typeAmpRef.current += (targetType - typeAmpRef.current) * Math.min(1, delta * 4)
    const amp = typeAmpRef.current
    const tap = clock.elapsedTime * 9.2

    head.rotation.x = -0.18 - look * 0.42
    head.rotation.y = 0.08 - look * 0.06
    head.rotation.z = look * 0.04

    leftHand.position.y = Math.sin(tap) * 0.014 * amp
    rightHand.position.y = Math.sin(tap + 1.15) * 0.014 * amp
    leftHand.position.z = Math.sin(tap + 0.4) * 0.006 * amp
    rightHand.position.z = Math.sin(tap + 1.5) * 0.006 * amp

    leftArm.rotation.x = 0.12 + Math.sin(tap) * 0.035 * amp
    rightArm.rotation.x = 0.12 + Math.sin(tap + 1.15) * 0.035 * amp
  })

  return (
    <group position={[0.02, 0, -0.08]} rotation={[0, 0.38, 0]}>
      <RoundedBox
        args={[0.34, 0.06, 0.32]}
        radius={0.03}
        smoothness={3}
        position={[0, 0.4, -0.02]}
        castShadow
      >
        <meshStandardMaterial color={palette.sage} roughness={0.7} />
      </RoundedBox>
      <mesh position={[0, 0.2, -0.02]} castShadow>
        <cylinderGeometry args={[0.035, 0.04, 0.36, 10]} />
        <meshStandardMaterial color={palette.warmBrown} roughness={0.7} />
      </mesh>
      <RoundedBox
        args={[0.3, 0.28, 0.05]}
        radius={0.03}
        smoothness={3}
        position={[0, 0.58, -0.16]}
        castShadow
      >
        <meshStandardMaterial color={palette.peachMuted} roughness={0.72} />
      </RoundedBox>

      <mesh position={[0, 0.5, 0.02]} castShadow>
        <sphereGeometry args={[0.16, 14, 12]} />
        <meshStandardMaterial color={palette.bottoms} roughness={0.75} />
      </mesh>

      <RoundedBox
        args={[0.28, 0.32, 0.2]}
        radius={0.06}
        smoothness={3}
        position={[0, 0.68, 0.02]}
        rotation={[0.08, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color={palette.blouse} roughness={0.7} />
      </RoundedBox>

      <mesh position={[0, 0.84, 0.04]} castShadow>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshStandardMaterial color={palette.skin} roughness={0.65} />
      </mesh>

      <group ref={headRef} position={[0, 0.98, 0.06]}>
        <mesh castShadow>
          <sphereGeometry args={[0.145, 16, 14]} />
          <meshStandardMaterial color={palette.skin} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.04, -0.02]} scale={[1.08, 1.02, 1.05]} castShadow>
          <sphereGeometry args={[0.15, 14, 12]} />
          <meshStandardMaterial color={palette.hair} roughness={0.78} />
        </mesh>
        <mesh position={[-0.13, -0.01, 0.01]} castShadow>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={palette.hair} roughness={0.78} />
        </mesh>
        <mesh position={[0.13, -0.01, 0.01]} castShadow>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={palette.hair} roughness={0.78} />
        </mesh>
        <mesh position={[-0.045, 0.02, 0.12]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color={palette.inkStrong} roughness={0.4} />
        </mesh>
        <mesh position={[0.045, 0.02, 0.12]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color={palette.inkStrong} roughness={0.4} />
        </mesh>
        <mesh position={[-0.07, -0.015, 0.115]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color={palette.peach} roughness={0.7} />
        </mesh>
        <mesh position={[0.07, -0.015, 0.115]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color={palette.peach} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.045, 0.125]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[0.028, 0.006, 6, 12, Math.PI]} />
          <meshStandardMaterial color={palette.warmBrown} roughness={0.55} />
        </mesh>
      </group>

      <group ref={leftArmRef} position={[-0.16, 0.74, 0.06]}>
        <mesh position={[0, -0.08, 0.08]} rotation={[0.7, 0, 0.18]} castShadow>
          <capsuleGeometry args={[0.038, 0.16, 4, 8]} />
          <meshStandardMaterial color={palette.blouse} roughness={0.7} />
        </mesh>
        <group ref={leftHandRef} position={[-0.02, -0.16, 0.2]}>
          <mesh castShadow>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshStandardMaterial color={palette.skin} roughness={0.62} />
          </mesh>
        </group>
      </group>

      <group ref={rightArmRef} position={[0.16, 0.74, 0.06]}>
        <mesh position={[0, -0.08, 0.08]} rotation={[0.7, 0, -0.18]} castShadow>
          <capsuleGeometry args={[0.038, 0.16, 4, 8]} />
          <meshStandardMaterial color={palette.blouse} roughness={0.7} />
        </mesh>
        <group ref={rightHandRef} position={[0.02, -0.16, 0.2]}>
          <mesh castShadow>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshStandardMaterial color={palette.skin} roughness={0.62} />
          </mesh>
        </group>
      </group>

      <mesh position={[-0.08, 0.28, 0.14]} rotation={[1.15, 0, 0.08]} castShadow>
        <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
        <meshStandardMaterial color={palette.bottoms} roughness={0.75} />
      </mesh>
      <mesh position={[0.08, 0.28, 0.14]} rotation={[1.15, 0, -0.08]} castShadow>
        <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
        <meshStandardMaterial color={palette.bottoms} roughness={0.75} />
      </mesh>
    </group>
  )
}
