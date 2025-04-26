'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Info } from 'lucide-react';

interface JobEntry {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
}

export default function JobEntryListPage() {
  const [jobEntries, setJobEntries] = useState<JobEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobEntries = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-entry`);
        const data = await res.json();
        setJobEntries(data);
      } catch (error) {
        console.error('Error al obtener los puestos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobEntries();
  }, []);

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-purple-400 flex items-center gap-2">
          <FileText className="w-6 h-6" /> Puestos de Entrada
        </h1>
        <p className="text-sm text-gray-400">Listado de chats disponibles según puesto.</p>
      </div>

      {loading ? (
        <p className="text-gray-400">Cargando puestos...</p>
      ) : jobEntries.length === 0 ? (
        <p className="text-gray-500 italic">No hay puestos creados aún.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobEntries.map((job) => (
            <div key={job.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-lg">
              <h2 className="text-lg font-semibold text-purple-300 mb-1">{job.name}</h2>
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
                >
                  <Info className="w-4 h-4" /> Ver Chat
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
