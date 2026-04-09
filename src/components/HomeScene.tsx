import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function Terrain() {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(20, 20, 60, 60);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.5) * Math.cos(y * 0.5) * 0.6 + Math.random() * 0.15);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh ref={mesh} geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <meshStandardMaterial color="#1a3a2a" wireframe={false} flatShading />
    </mesh>
  );
}

function WaterPlane() {
  const mesh = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (mesh.current) {
      const t = clock.getElapsedTime();
      const cycle = (t % 12) / 12;
      const height = -0.5 + Math.sin(cycle * Math.PI) * 1.2;
      mesh.current.position.y = height;
    }
    if (materialRef.current) {
      const t = clock.getElapsedTime();
      materialRef.current.opacity = 0.35 + Math.sin(t * 2) * 0.08;
    }
  });

  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial
        ref={materialRef}
        color="#00ccff"
        transparent
        opacity={0.35}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function SimpleBuildings() {
  const positions: [number, number, number, number, number][] = [
    [-3, -2, 1, 2.5, 1],
    [-1, -3, 0.8, 1.5, 0.8],
    [1, -1, 1.2, 3, 1.2],
    [2.5, -2, 0.7, 1.8, 0.7],
    [4, 0, 1, 2, 1],
    [-2, 1, 1.3, 1, 1.5],
    [0, 2, 0.6, 0.8, 0.6],
  ];

  return (
    <>
      {positions.map(([x, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, sy / 2 - 0.5, z]}>
          <boxGeometry args={[sx, sy, sz]} />
          <meshStandardMaterial color="#1a2a4a" emissive="#00aaff" emissiveIntensity={0.08} />
        </mesh>
      ))}
    </>
  );
}

function GridFloor() {
  return (
    <gridHelper args={[20, 40, "#003355", "#002233"]} position={[0, -0.49, 0]} />
  );
}

const HomeScene = () => {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [8, 6, 8], fov: 50 }}
        gl={{ antialias: true }}
      >
        <fog attach="fog" args={["#0a0e1a", 10, 30]} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 8, 5]} intensity={0.6} color="#88ccff" />
        <pointLight position={[0, 3, 0]} intensity={0.5} color="#00ccff" />
        <Terrain />
        <WaterPlane />
        <SimpleBuildings />
        <GridFloor />
        <OrbitControls
          enablePan={false}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={5}
          maxDistance={18}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};

export default HomeScene;
