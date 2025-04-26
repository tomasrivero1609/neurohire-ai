'use client';

import Link from 'next/link';
import { Briefcase, MessagesSquare } from 'lucide-react';
import ParticlesBackground from '@/components/ParticlesBackground';
import { motion } from 'framer-motion';

export default function HomePage() {
  return (
    <main className="h-[calc(100vh-4rem)] pt-16 flex flex-col justify-center items-center bg-gradient-to-b from-gray-950 via-black to-gray-900 text-white px-6 overflow-hidden relative">
      <ParticlesBackground />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 z-0 pointer-events-none" />

      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-4xl md:text-6xl font-bold text-center mb-4 z-10"
      >
        Bienvenido a <span className="text-purple-400">NeuroHire AI</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="text-lg md:text-xl text-gray-300 text-center max-w-xl mb-8 z-10"
      >
        Entrevistas laborales potenciadas por inteligencia artificial.
        Evaluamos perfiles con precisión y empatía, en tiempo real.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="flex flex-col sm:flex-row gap-4 z-10"
      >
        <Link
          href="/admin/interviews"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-medium text-lg shadow-lg"
        >
          <MessagesSquare className="w-5 h-5" /> Ver entrevistas
        </Link>

        <Link
          href="/admin/job-entry"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gray-800 hover:bg-gray-700 text-white font-medium text-lg shadow-lg border border-gray-700"
        >
          <Briefcase className="w-5 h-5" /> Gestionar puestos
        </Link>
      </motion.div>

      <footer className="absolute bottom-4 text-xs text-gray-500 z-10">
        Tomás Rivero developed NeuroHire © {new Date().getFullYear()}
      </footer>
    </main>
  );
}
