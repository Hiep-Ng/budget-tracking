import { RoundedBox } from '@react-three/drei'
import type { AccountantPalette } from './accountant-palette'

type AccountantSafeProps = {
  palette: AccountantPalette
}

export function AccountantSafe({ palette }: AccountantSafeProps) {
  return (
    <group position={[-0.58, 0, -0.62]} rotation={[0, 0.95, 0]}>
      <RoundedBox
        args={[0.62, 0.78, 0.42]}
        radius={0.06}
        smoothness={3}
        position={[0, 0.39, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={palette.sage}
          roughness={0.72}
          metalness={0.08}
        />
      </RoundedBox>

      <mesh position={[0, 0.42, 0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.04, 20]} />
        <meshStandardMaterial
          color={palette.mutedFill}
          roughness={0.55}
          metalness={0.12}
        />
      </mesh>

      <mesh position={[0, 0.42, 0.245]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.145, 0.018, 8, 20]} />
        <meshStandardMaterial
          color={palette.sageInk}
          roughness={0.45}
          metalness={0.18}
        />
      </mesh>

      <mesh position={[0, 0.42, 0.26]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.16, 10]} />
        <meshStandardMaterial
          color={palette.warmBrown}
          roughness={0.5}
          metalness={0.15}
        />
      </mesh>

      <mesh position={[0.07, 0.42, 0.275]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial
          color={palette.peach}
          roughness={0.45}
          metalness={0.1}
        />
      </mesh>
    </group>
  )
}
