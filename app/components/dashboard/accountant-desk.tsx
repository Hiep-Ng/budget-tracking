import { RoundedBox } from '@react-three/drei'
import type { AccountantPalette } from './accountant-palette'

type AccountantDeskProps = {
  palette: AccountantPalette
}

export function AccountantDesk({ palette }: AccountantDeskProps) {
  return (
    <group position={[0.08, 0, 0.38]}>
      <RoundedBox
        args={[1.42, 0.06, 0.62]}
        radius={0.03}
        smoothness={3}
        position={[0, 0.5, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={palette.wood} roughness={0.68} />
      </RoundedBox>

      {[
        [-0.6, 0.24, -0.22],
        [0.6, 0.24, -0.22],
        [-0.6, 0.24, 0.22],
        [0.6, 0.24, 0.22],
      ].map((position) => (
        <mesh
          key={position.join(',')}
          position={position as [number, number, number]}
          castShadow
        >
          <cylinderGeometry args={[0.03, 0.035, 0.48, 10]} />
          <meshStandardMaterial color={palette.warmBrown} roughness={0.7} />
        </mesh>
      ))}

      <group position={[-0.18, 0.53, -0.12]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.05, 0.16, 10]} />
          <meshStandardMaterial color={palette.inkStrong} roughness={0.55} />
        </mesh>
        <RoundedBox
          args={[0.52, 0.36, 0.05]}
          radius={0.03}
          smoothness={3}
          position={[0, 0.3, 0]}
          rotation={[-0.12, 0.18, 0]}
          castShadow
        >
          <meshStandardMaterial color={palette.warmBrown} roughness={0.5} />
        </RoundedBox>
        <mesh position={[0.01, 0.3, 0.028]} rotation={[-0.12, 0.18, 0]}>
          <planeGeometry args={[0.44, 0.28]} />
          <meshStandardMaterial
            color={palette.butter}
            roughness={0.35}
            emissive={palette.butter}
            emissiveIntensity={0.18}
          />
        </mesh>
      </group>

      <RoundedBox
        args={[0.5, 0.025, 0.16]}
        radius={0.012}
        smoothness={2}
        position={[-0.08, 0.545, 0.16]}
        castShadow
      >
        <meshStandardMaterial color={palette.mutedFill} roughness={0.6} />
      </RoundedBox>

      {[-0.16, -0.08, 0, 0.08, 0.16].map((x) => (
        <mesh key={x} position={[-0.08 + x, 0.562, 0.16]}>
          <boxGeometry args={[0.055, 0.012, 0.04]} />
          <meshStandardMaterial color={palette.surface} roughness={0.7} />
        </mesh>
      ))}

      <mesh position={[0.32, 0.545, 0.14]} rotation={[-0.2, 0.4, 0]} castShadow>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshStandardMaterial color={palette.peachMuted} roughness={0.55} />
      </mesh>

      <RoundedBox
        args={[0.18, 0.012, 0.22]}
        radius={0.008}
        smoothness={2}
        position={[0.48, 0.54, -0.08]}
        rotation={[0, -0.25, 0]}
        castShadow
      >
        <meshStandardMaterial color={palette.cream} roughness={0.8} />
      </RoundedBox>
      <RoundedBox
        args={[0.16, 0.01, 0.2]}
        radius={0.008}
        smoothness={2}
        position={[0.5, 0.55, -0.06]}
        rotation={[0, -0.12, 0]}
      >
        <meshStandardMaterial color={palette.surface} roughness={0.82} />
      </RoundedBox>
    </group>
  )
}
