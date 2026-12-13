'use client';

import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

type Question = {
  question_text: string;
  options: Record<string, string>;
  correct_answer: string;
};

const ZONES = [
  { key: 'A', x: -6, color: '#ef4444' },
  { key: 'B', x: -2, color: '#3b82f6' },
  { key: 'C', x: 2, color: '#10b981' },
  { key: 'D', x: 6, color: '#f59e0b' },
];

function Player({ onSelectZone }: { onSelectZone: (zone: string) => void }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const down = (e: KeyboardEvent) => (keys.current[e.key.toLowerCase()] = true);
    const up = (e: KeyboardEvent) => (keys.current[e.key.toLowerCase()] = false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, delta) => {
    const speed = 8 * delta;
    if (keys.current['w']) meshRef.current.position.z -= speed;
    if (keys.current['s']) meshRef.current.position.z += speed;
    if (keys.current['a']) meshRef.current.position.x -= speed;
    if (keys.current['d']) meshRef.current.position.x += speed;

    if (meshRef.current.position.z < -4) {
      const px = meshRef.current.position.x;
      const hit = ZONES.find((z) => Math.abs(px - z.x) < 1.8);
      if (hit) {
        onSelectZone(hit.key);
        meshRef.current.position.set(0, 0.5, 4);
      }
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0.5, 4]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  );
}

export default function QuizArena({
  question,
  onAnswer,
}: {
  question: Question;
  onAnswer: (isCorrect: boolean) => void;
}) {
  return (
    <div style={{ width: '100%', height: '500px', backgroundColor: '#0f172a', borderRadius: '12px', overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 8, 12], fov: 50 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 5]} intensity={1} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#334155" />
        </mesh>

        {ZONES.map((z) => (
          <group key={z.key} position={[z.x, 0.05, -5]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.2, 3.2]} />
              <meshStandardMaterial color={z.color} />
            </mesh>
            <Text position={[0, 1, 0]} fontSize={0.8} color="white">
              {`${z.key}: ${question.options[z.key]}`}
            </Text>
          </group>
        ))}

        <Player onSelectZone={(zoneKey) => onAnswer(zoneKey === question.correct_answer)} />
      </Canvas>
    </div>
  );
}
