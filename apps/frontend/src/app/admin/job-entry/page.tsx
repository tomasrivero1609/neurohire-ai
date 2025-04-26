'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2, FileText, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import ParticlesBackground from '@/components/ParticlesBackground';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface JobEntry {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
}

export default function AdminJobEntryPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [jobEntries, setJobEntries] = useState<JobEntry[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchJobEntries = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-entry`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setJobEntries(data);
        } else {
          setJobEntries([]);
        }
      } catch (error) {
        console.error('Error al obtener los puestos:', error);
        setJobEntries([]);
      } finally {
        setLoadingJobs(false);
      }
    };
    fetchJobEntries();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('El nombre del puesto es obligatorio');
  
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-entry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
  
      if (!res.ok) throw new Error('Error creando el puesto');
  
      const newJobEntry = await res.json(); // Obtén el puesto recién creado
  
      // Actualiza el estado con el nuevo puesto creado
      setJobEntries((prev) => [...prev, newJobEntry]);
  
      toast.success('Puesto creado exitosamente');
      setName('');
      setDescription('');
    } catch (err) {
      toast.error('Error al crear el puesto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] pt-4 px-6 bg-black text-white py-10">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-purple-400 flex justify-center items-center gap-2">
            <FileText className="w-7 h-7" /> Gestión de Puestos
          </h1>
          <p className="text-sm text-gray-400">
            Aquí podés crear y visualizar los puestos de entrada disponibles.
          </p>
        </div>

        {/* Formulario */}
        <form
          onSubmit={handleCreate}
          className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-5"
        >
          <div>
            <label className="block mb-1 text-sm text-purple-300 font-medium">Nombre del puesto</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Ej: Desarrollador Backend"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-purple-300 font-medium">Descripción (opcional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={3}
              placeholder="Breve resumen del puesto..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-xl text-sm font-medium disabled:opacity-50 shadow-lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Crear Puesto
          </button>
        </form>

        {/* Lista de puestos */}
        <section>
          <h2 className="text-xl font-semibold text-purple-300 text-center mb-6">📋 Puestos existentes</h2>
          {loadingJobs ? (
            <p className="text-center text-gray-400">Cargando puestos...</p>
          ) : jobEntries.length === 0 ? (
            <p className="text-center text-gray-500 italic">No hay puestos creados aún.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobEntries.map((job) => (
                <div
                  key={job.id}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-xl hover:border-purple-600 transition-all duration-300"
                >
                  <h3 className="text-lg font-semibold text-purple-300 mb-1">{job.name}</h3>
                  {job.description && (
                    <p className="text-sm text-gray-400 mb-2 line-clamp-3">{job.description}</p>
                  )}
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-xs text-gray-500">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                    <Link
                      href={`/chat/${job.slug}`}
                      className="text-sm text-purple-400 hover:underline flex items-center gap-1"
                      target="_blank" // Añadido para abrir en nueva pestaña
                    >
                      <Info className="w-4 h-4" /> Ver Chat
                    </Link>

                  </div>
                  <button
                    onClick={() => {
                      const url = `${window.location.origin}/chat/${job.slug}`;
                      navigator.clipboard.writeText(url);
                      toast.success('Enlace copiado al portapapeles 📎');
                    }}
                    className="mt-3 text-sm text-purple-300 hover:text-white hover:underline transition-all"
                  >
                    📎 Copiar enlace al chat
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
