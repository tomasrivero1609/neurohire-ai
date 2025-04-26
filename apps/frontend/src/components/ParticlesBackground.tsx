'use client';

import { useEffect, useState } from 'react';
import Particles from '@tsparticles/react';
import { tsParticles } from '@tsparticles/engine';
import { loadLinksPreset } from '@tsparticles/preset-links';

export default function ParticlesBackground() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadLinksPreset(tsParticles).then(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <Particles
      id="tsparticles"
      options={{
        preset: 'links',
        background: { color: 'transparent' },
        fullScreen: { enable: true, zIndex: 0 },
        particles: {
          color: { value: '#a855f7' },
          links: { color: '#a855f7', opacity: 0.2 },
          move: { enable: true, speed: 1 },
          number: { value: 50 },
          opacity: { value: 0.3 },
          size: { value: 3 }
        }
      }}
      className="absolute inset-0 z-0"
    />
  );
}
