'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { liveMotion } from '@/lib/store';

interface CoreProps {
  reducedMotion: boolean;
  theme: 'dark' | 'light';
}

interface StrutTransform {
  midpoint: THREE.Vector3;
  quaternion: THREE.Quaternion;
  length: number;
  radialDir: THREE.Vector3;
}

/**
 * Hero Object: "THE LATTICE CORE"
 * - Dark anodised metallic icosahedral lattice shell built from instanced struts (~90-120 unique edges)
 * - Three concentric counter-rotating thin rings (radii 2.2, 2.9, 3.6)
 * - Inner glowing signal nucleus feeding Bloom
 * - Iris-open expansion when camera passes into the Observation Chamber (About)
 * - Single subtle pulse after 8s idle on Hero
 */
export default function Core({ reducedMotion, theme }: CoreProps) {
  const isLight = theme === 'light';
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const strutsRef = useRef<THREE.InstancedMesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pulseStartRef = useRef<number | null>(null);

  const struts = useMemo<StrutTransform[]>(() => {
    const ico = new THREE.IcosahedronGeometry(1.6, 1);
    const edges = new THREE.EdgesGeometry(ico);
    const pos = edges.attributes.position as THREE.BufferAttribute;
    const up = new THREE.Vector3(0, 1, 0);
    const seen = new Set<string>();
    const list: StrutTransform[] = [];

    for (let i = 0; i < pos.count; i += 2) {
      const a = new THREE.Vector3().fromBufferAttribute(pos, i);
      const b = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
      const keyA = `${a.x.toFixed(2)},${a.y.toFixed(2)},${a.z.toFixed(2)}`;
      const keyB = `${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)}`;
      const key = keyA < keyB ? `${keyA}|${keyB}` : `${keyB}|${keyA}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const dir = b.clone().sub(a);
      const length = dir.length();
      const midpoint = a.clone().add(b).multiplyScalar(0.5);
      const quaternion = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      const radialDir = midpoint.clone().normalize();
      list.push({ midpoint, quaternion, length, radialDir });
    }

    ico.dispose();
    edges.dispose();
    return list;
  }, []);

  useEffect(() => {
    const mesh = strutsRef.current;
    if (!mesh) return;
    struts.forEach((strut, i) => {
      dummy.position.copy(strut.midpoint);
      dummy.quaternion.copy(strut.quaternion);
      dummy.scale.set(1, strut.length, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy, struts]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const root = rootRef.current;
    const mesh = strutsRef.current;
    if (!root || !mesh) return;

    const p = liveMotion.smoothProgress;

    // Frame the Core + its attached blue pedestal cleanly BACK & RIGHT during Hero
    // so the entire ring system and plate stay unclipped inside the viewport with
    // generous breathing room from both GAURAV and the top/bottom HUD chrome.
    const heroWeight = Math.max(0, 1 - p * 4.5);
    const heroFade = Math.max(0, 1 - THREE.MathUtils.smoothstep(p, 0.05, 0.2));
    const desktopRightOffset =
      size.width >= 1200 ? 4.35 : size.width >= 900 ? 3.45 : size.width >= 768 ? 2.2 : 0;
    const targetX = desktopRightOffset * heroFade;
    const targetZ = (size.width >= 768 ? -2.8 : -2.2) * heroFade;
    root.position.x = THREE.MathUtils.lerp(root.position.x, targetX, 1 - Math.exp(-5 * dt));
    root.position.z = THREE.MathUtils.lerp(root.position.z, targetZ, 1 - Math.exp(-5 * dt));

    const heroScale = size.width >= 900 ? 0.78 + (1 - heroFade) * 0.22 : 0.72;
    root.scale.setScalar(heroScale);

    // Gentle tilt toward pointer on hero, calmer when passing through
    if (!reducedMotion) {
      root.rotation.y += dt * 0.09;
      root.rotation.x = THREE.MathUtils.lerp(
        root.rotation.x,
        liveMotion.pointerY * 0.18 * heroWeight,
        1 - Math.exp(-3.5 * dt)
      );
      root.rotation.z = THREE.MathUtils.lerp(
        root.rotation.z,
        -liveMotion.pointerX * 0.12 * heroWeight,
        1 - Math.exp(-3.5 * dt)
      );
    }

    // Iris-open separation as camera pushes into About (progress 0.14 -> 0.24)
    const iris = THREE.MathUtils.smoothstep(p, 0.13, 0.25);
    if (iris > 0.001 || liveMotion.scrollVelocity !== 0) {
      for (let i = 0; i < struts.length; i++) {
        const s = struts[i]!;
        const expand = iris * 2.4;
        dummy.position.copy(s.midpoint).addScaledVector(s.radialDir, expand);
        dummy.quaternion.copy(s.quaternion);
        dummy.scale.set(1, s.length * (1 - iris * 0.15), 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // Concentric rings slowly counter-rotate
    if (!reducedMotion) {
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z += dt * 0.14;
        ring1Ref.current.rotation.x += dt * 0.03;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.z -= dt * 0.09;
        ring2Ref.current.rotation.y += dt * 0.06;
      }
      if (ring3Ref.current) {
        ring3Ref.current.rotation.y -= dt * 0.05;
        ring3Ref.current.rotation.x += dt * 0.025;
      }
    }

    // Subtle 8-second idle pulse on Hero nucleus
    if (nucleusRef.current) {
      const now = performance.now();
      const idleMs = now - liveMotion.lastInteractionMs;
      let scale = 1;

      if (!reducedMotion && p < 0.15 && idleMs > 8000) {
        if (pulseStartRef.current === null) {
          pulseStartRef.current = now;
        }
        const elapsed = (now - pulseStartRef.current) / 1000;
        if (elapsed < 1.6) {
          scale = 1 + Math.sin((elapsed / 1.6) * Math.PI) * 0.24;
        } else if (elapsed > 8) {
          pulseStartRef.current = now;
        }
      } else {
        pulseStartRef.current = null;
      }

      const breath = reducedMotion ? 1 : 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
      nucleusRef.current.scale.setScalar(scale * breath);
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Lift the entire Core sculpture slightly up so even the widest outer ring
          never clips or mixes into the blue plate below */}
      <group position={[0, 0.85, 0]}>
      {/* Dark anodised metallic icosahedral lattice struts */}
      <instancedMesh
        ref={strutsRef}
        args={[undefined, undefined, struts.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.022, 0.022, 1, 6]} />
        <meshPhysicalMaterial
          color={isLight ? '#475569' : '#647791'}
          emissive={isLight ? '#000000' : '#1b3556'}
          emissiveIntensity={isLight ? 0 : 0.42}
          metalness={isLight ? 0.55 : 0.78}
          roughness={isLight ? 0.38 : 0.3}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
        />
      </instancedMesh>

      {/* Thin subtle inner wireframe cage */}
      <mesh>
        <icosahedronGeometry args={[1.25, 0]} />
        <meshBasicMaterial
          color={isLight ? '#3b82f6' : '#5e95ff'}
          wireframe
          transparent
          opacity={isLight ? 0.22 : 0.3}
        />
      </mesh>

      {/* Three concentric thin metallic rings (2.2, 2.9, 3.6) */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3.1, 0.4, 0]}>
        <torusGeometry args={[2.2, 0.018, 12, 120]} />
        <meshPhysicalMaterial
          color={isLight ? '#64748b' : '#859ab5'}
          emissive={isLight ? '#000000' : '#1f324a'}
          emissiveIntensity={isLight ? 0 : 0.45}
          metalness={isLight ? 0.5 : 0.78}
          roughness={isLight ? 0.4 : 0.28}
          clearcoat={0.3}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 4.2, Math.PI / 5, 0.2]}>
        <torusGeometry args={[2.9, 0.015, 12, 140]} />
        <meshBasicMaterial color={isLight ? '#2563eb' : '#60a5fa'} transparent opacity={isLight ? 0.65 : 0.85} />
      </mesh>

      <mesh ref={ring3Ref} rotation={[Math.PI / 2.2, -0.35, 0.6]}>
        <torusGeometry args={[3.6, 0.016, 12, 160]} />
        <meshPhysicalMaterial
          color={isLight ? '#64748b' : '#5e7390'}
          emissive={isLight ? '#000000' : '#18304d'}
          emissiveIntensity={isLight ? 0 : 0.38}
          metalness={isLight ? 0.45 : 0.75}
          roughness={isLight ? 0.44 : 0.34}
          clearcoat={0.25}
        />
      </mesh>

      {/* Glowing signal nucleus feeding Bloom */}
      <mesh ref={nucleusRef}>
        <sphereGeometry args={[0.26, 28, 28]} />
        <meshBasicMaterial color={[0.35, 0.68, 1.9]} toneMapped={false} />
      </mesh>

      {/* Faint inner halo */}
      <mesh>
        <sphereGeometry args={[0.48, 24, 24]} />
        <meshBasicMaterial
          color="#3d7bff"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      </group>

      {/* Original sleek deep-blue circular plate positioned cleanly BELOW the rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.35, 0]} receiveShadow>
        <circleGeometry args={[3.9, 64]} />
        <meshPhysicalMaterial
          color={isLight ? '#64748b' : '#0a255e'}
          emissive={isLight ? '#1e3a8a' : '#061a44'}
          emissiveIntensity={isLight ? 0.12 : 0.45}
          metalness={isLight ? 0.35 : 0.78}
          roughness={isLight ? 0.55 : 0.38}
          clearcoat={0.25}
          clearcoatRoughness={0.35}
        />
      </mesh>
    </group>
  );
}
