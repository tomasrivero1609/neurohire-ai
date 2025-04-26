'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Bot,
  User,
  Mail,
  Phone,
  Reply,
  ArrowLeft,
  Briefcase,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

type Message = {
  role: string;
  content: string;
};

export default function InterviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [interview, setInterview] = useState<{
    candidate?: string;
    createdAt: string;
    messages: Message[];
    phone?: string;
    email?: string;
    jobEntry?: { name: string };
    reviewed?: boolean;
  } | null>(null);

  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchInterview = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview/${id}`);
        const data = await res.json();
        setInterview(data);
      } catch (err) {
        console.error('Error al obtener la entrevista:', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchSummary = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview/${id}/summary`);
        const data = await res.json();
        setSummary(data.summary);
      } catch (err) {
        console.error('Error al obtener el resumen:', err);
      }
    };

    fetchInterview();
    fetchSummary();
  }, [id]);

  const renderMessage = (msg: Message, i: number) => (
    <div
      key={i}
      className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
    >
      <div className="flex gap-2 items-start">
        {msg.role === 'assistant' && <Bot className="w-5 h-5 mt-1 text-purple-400" />}
        <div
          className={`max-w-[80%] rounded-xl px-4 py-3 text-sm shadow-md whitespace-pre-wrap ${
            msg.role === 'user'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-800 text-gray-100'
          }`}
        >
          <ReactMarkdown>{msg.content}</ReactMarkdown>
        </div>
        {msg.role === 'user' && <User className="w-5 h-5 mt-1 text-purple-300" />}
      </div>
    </div>
  );

  return (
    <main className="p-6 text-white bg-black min-h-screen">
      <div className="mb-6 border-b border-gray-800 pb-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-purple-300">🧠 Detalles de la Entrevista</h1>
          <button
            onClick={() => router.push('/admin/interviews')}
            className="inline-flex items-center gap-2 text-sm bg-gray-800 border border-gray-700 text-gray-300 px-3 py-2 rounded hover:bg-gray-700"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
        </div>

        {loading ? (
          <p className="text-gray-400">Cargando entrevista...</p>
        ) : !interview ? (
          <p className="text-red-500">No se encontró la entrevista.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-400">
            <div className="space-y-2">
              <p><span className="font-semibold text-white">📅 Fecha:</span> {new Date(interview.createdAt).toLocaleString()}</p>
              <p><span className="font-semibold text-white">👤 Candidato:</span> {interview.candidate || 'Anónimo'}</p>
              {interview.jobEntry?.name && (
                <p className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4 text-purple-400" /> <span>{interview.jobEntry.name}</span>
                </p>
              )}
              {interview.phone && (
                <p className="flex items-center gap-1">
                  <Phone className="w-4 h-4 text-purple-400" /> <span>{interview.phone}</span>
                </p>
              )}
              {interview.email && (
                <p className="flex items-center gap-1">
                  <Mail className="w-4 h-4 text-purple-400" /> <span>{interview.email}</span>
                </p>
              )}
              {!interview.reviewed && (
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview/${id}/review`, {
                        method: 'PATCH',
                      });
                      if (res.ok) {
                        toast.success('Entrevista marcada como revisada');
                        setInterview((prev) => prev ? { ...prev, reviewed: true } : prev);
                      } else {
                        toast.error('Error al marcar como revisada');
                      }
                    } catch (err) {
                      toast.error('Error al conectar con el servidor');
                    }
                  }}
                  className="mt-2 inline-flex items-center gap-2 text-sm text-green-400 hover:underline"
                >
                  ✅ Marcar como revisada
                </button>
              )}
              {interview.reviewed && (
                <p className="mt-2 text-sm text-green-500 font-semibold">✅ Entrevista revisada</p>
              )}
              {interview.email && (
                <div className="flex items-center gap-4 mt-2">
                  <a
                    href={`mailto:${interview.email}`}
                    className="inline-flex items-center gap-2 text-sm text-purple-400 hover:underline"
                  >
                    <Reply className="w-4 h-4" /> Contactar candidato
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {summary && (
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 shadow-lg mb-6 space-y-4">
          <h2 className="text-xl font-bold text-purple-300 flex items-center gap-2">
            🧾 Perfil del Candidato
          </h2>
          <div className="prose prose-invert prose-sm text-gray-300 max-w-none">
            <ReactMarkdown>{summary}</ReactMarkdown>
          </div>
        </div>
      )}

      {!loading && interview && (
        <div className="space-y-4 max-h-[75vh] overflow-y-auto border border-gray-800 rounded-xl p-5 bg-gray-900 shadow-lg">
          {interview.messages.map((msg, i) => renderMessage(msg, i))}
        </div>
      )}
    </main>
  );
}