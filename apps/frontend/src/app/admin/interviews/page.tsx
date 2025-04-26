'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ParticlesBackground from '@/components/ParticlesBackground';
import {
  User,
  Brain,
  Loader2,
  Filter,
  CheckCircle,
  Clock,
  ClipboardCopy,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Interview {
  id: string;
  createdAt: string;
  candidate?: string;
  summary?: string[];
  jobEntry?: {
    name: string;
  };
  reviewed?: boolean;
}

export default function AdminInterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterText, setFilterText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setInterviews(data);
        }
      } catch (err) {
        console.error('Error al obtener entrevistas:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  const filteredInterviews = interviews.filter((int) => {
    const lowerFilter = filterText.toLowerCase();
    return (
      int.candidate?.toLowerCase().includes(lowerFilter) ||
      int.jobEntry?.name?.toLowerCase().includes(lowerFilter)
    );
  });

  return (
    <main className="min-h-[calc(100vh-4rem)] pt-20 px-6 bg-black text-white">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-3xl font-bold mb-2">📂 Panel de Entrevistas</h1>
          <p className="text-gray-400 text-sm">
            Historial de entrevistas realizadas con NeuroHire AI
          </p>
        </header>

        {/* Filtro */}
        <div>
          <label className="flex items-center gap-2 mb-2 text-sm text-purple-300">
            <Filter className="w-4 h-4" /> Filtrar por candidato o puesto
          </label>
          <input
            type="text"
            placeholder="Buscar..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="w-full max-w-xl px-4 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none"
          />
        </div>

        {/* Contenido */}
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
            <span className="ml-2 text-gray-400">Cargando entrevistas...</span>
          </div>
        ) : filteredInterviews.length === 0 ? (
          <p className="text-center text-gray-500">No se encontraron entrevistas con ese filtro.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInterviews.map((int) => (
              <div
                key={int.id}
                className="p-5 rounded-2xl border border-gray-800 bg-gradient-to-br from-gray-900 to-gray-950 shadow-md hover:border-purple-600 transition-all"
              >
                <p className="text-xs text-gray-400 mb-1">
                  {new Date(int.createdAt).toLocaleString()}
                </p>

                <p className="text-lg font-semibold flex items-center gap-2 text-purple-200">
                  <User className="w-4 h-4 text-purple-400" /> {int.candidate || 'Candidato anónimo'}
                </p>

                {int.jobEntry?.name && (
                  <p className="text-sm text-gray-300 italic mb-1">
                    Puesto: {int.jobEntry.name}
                  </p>
                )}

                <p className="text-sm text-purple-300 flex items-center gap-1 mb-1">
                  <Brain className="w-4 h-4" /> {int.summary?.length || 0} análisis generados
                </p>

                <p className="text-sm text-gray-400 flex items-center gap-1 mb-4">
                  {int.reviewed ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-400" /> Revisada
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 text-yellow-400" /> Pendiente
                    </>
                  )}
                </p>

                <Link
                  href={`/admin/interviews/${int.id}`}
                  className="block text-center text-sm px-4 py-2 bg-purple-600 rounded-full hover:bg-purple-700 transition font-medium"
                >
                  Ver detalles
                </Link>

                <button
                  onClick={() => {
                    const url = `${window.location.origin}/admin/interviews/${int.id}`;
                    navigator.clipboard.writeText(url);
                    setCopiedId(int.id);
                    toast.success('Enlace copiado 📎');
                    setTimeout(() => setCopiedId(null), 2000);
                  }}
                  className="mt-3 flex items-center gap-1 text-xs text-purple-300 hover:text-white hover:underline transition"
                >
                  {copiedId === int.id ? (
                    <>
                      <Check className="w-4 h-4 text-green-400" /> Copiado
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-4 h-4" /> Copiar enlace al detalle
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
