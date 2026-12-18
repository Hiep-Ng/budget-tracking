export function LowPoly({
  color,
  position,
  rotation,
  scale,
  radius = 1,
}: {
  color: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number] | number
  radius?: number
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <icosahedronGeometry args={[radius, 0]} />
      <meshStandardMaterial color={color} flatShading roughness={0.94} />
    </mesh>
  )
}

export function LowPolyCone({
  color,
  position,
  rotation,
  radius,
  height,
}: {
  color: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  radius: number
  height: number
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <coneGeometry args={[radius, height, 4]} />
      <meshStandardMaterial color={color} flatShading roughness={0.94} />
    </mesh>
  )
}

export function LowPolyLeg({
  color,
  position,
  height,
  radius,
}: {
  color: string
  position: [number, number, number]
  height: number
  radius: number
}) {
  return (
    <mesh position={position}>
      <cylinderGeometry args={[radius, radius * 1.08, height, 4]} />
      <meshStandardMaterial color={color} flatShading roughness={0.94} />
    </mesh>
  )
}
