'use client';

import { useMemo, useRef } from 'react';
import { Environment as DreiEnvironment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/quality';
import { QUALITY_SPECS } from '@/lib/quality';

interface SceneEnvironmentProps {
  tier: QualityTier;
  theme: 'dark' | 'light';
}

export default function SceneEnvironment({ tier, theme }: SceneEnvironmentProps) {
  const isLight = theme === 'light';
  const spec = QUALITY_SPECS[tier];
  const shaftMatRef = useRef<THREE.ShaderMaterial>(null);

  const shaftShader = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#3D7BFF') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uColor;
        void main() {
          float vertical = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
          float sideFade = pow(max(0.0, sin(vUv.x * 3.14159265)), 3.0);
          float shimmer = 0.88 + 0.12 * sin(vUv.y * 6.0 - uTime * 0.3);
          float alpha = vertical * sideFade * shimmer * 0.055;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    }),
    []
  );

  useFrame((state) => {
    if (shaftMatRef.current) {
      shaftMatRef.current.uniforms.uTime!.value = state.clock.elapsedTime;
    }
  });

  return (
    <>
      <color attach="background" args={[isLight ? '#c9d3df' : '#020306']} />
      <fogExp2 attach="fog" args={[isLight ? '#bdc8d6' : '#02040a', isLight ? 0.015 : 0.022]} />

      {/* Balanced ambient lift for both Night and cool-grey Day scenes */}
      <ambientLight intensity={isLight ? 0.95 : 0.22} color={isLight ? '#f1f5f9' : '#b7c6db'} />

      {/* Cool directional key light from upper-left */}
      <directionalLight
        position={[-10, 14, 12]}
        intensity={2.2}
        color="#dbe6f6"
        castShadow={spec.shadowMapSize > 0}
        shadow-mapSize={[spec.shadowMapSize || 512, spec.shadowMapSize || 512]}
        shadow-bias={-0.0005}
      />

      {/* Restrained blue rim light behind hero / depth corridor */}
      <spotLight
        position={[2.5, 6, -10]}
        intensity={isLight ? 14 : 20}
        angle={0.68}
        penumbra={0.9}
        distance={50}
        color="#3d7bff"
      />

      {/* Subtle fill behind hangar & antenna */}
      <pointLight position={[0, 10, -70]} intensity={20} distance={50} color="#6b9bff" />
      <pointLight position={[0, 8, -148]} intensity={30} distance={48} color="#3d7bff" />

      {/* Procedural Lightformer environment rig — zero external HDRI downloads */}
      <DreiEnvironment resolution={tier === 'high' ? 256 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#dce6f5"
          position={[-8, 10, 8]}
          rotation={[Math.PI / 4, -Math.PI / 5, 0]}
          scale={[14, 3, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#3d7bff"
          position={[0, 2, -10]}
          rotation={[0, 0, 0]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#9bb1cc"
          position={[10, -4, 4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[12, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#1e293b"
          position={[0, -10, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />
      </DreiEnvironment>

      {/* Subtle soft radial volumetric glow cone (additive, no hard edges) */}
      <group position={[0, 1.4, -3.5]} rotation={[0.14, 0, -0.1]}>
        <mesh>
          <planeGeometry args={[12, 18]} />
          <shaderMaterial
            ref={shaftMatRef}
            args={[shaftShader]}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </>
  );
}
