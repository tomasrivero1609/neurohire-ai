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
  Video,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import SkeletonLoader from '@/components/SkeletonLoader';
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
    videoUrl?: string;
  } | null>(null);

  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'chat' | 'profile' | 'video'>('chat');
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || '';
  const uploadsUrl = process.env.NEXT_PUBLIC_UPLOADS_URL || '';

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

  if (loading) {
    return <SkeletonLoader />;
  }

  if (!interview) {
    return (
      <main className="flex items-center justify-center min-h-screen text-red-500 bg-black">
        No se encontró la entrevista.
      </main>
    );
  }

  return (
    <main className="p-6 text-white bg-black min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => router.push('/admin/interviews')}
          className="inline-flex items-center gap-2 text-sm bg-gray-800 border border-gray-700 text-gray-300 px-3 py-2 rounded hover:bg-gray-700"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <h1 className="text-2xl font-bold text-purple-300">
          🧠 Entrevista: {interview.candidate || 'Anónimo'}
        </h1>
      </div>

      {/* Candidato Info */}
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p><span className="font-semibold">📅 Fecha:</span> {new Date(interview.createdAt).toLocaleString()}</p>
            <p><span className="font-semibold">👤 Candidato:</span> {interview.candidate || 'Anónimo'}</p>
            {interview.jobEntry?.name && (
              <p className="flex items-center gap-1">
                <Briefcase className="w-4 h-4 text-purple-400" /> {interview.jobEntry.name}
              </p>
            )}
          </div>
          <div className="space-y-2">
            {interview.phone && (
              <p className="flex items-center gap-1">
                <Phone className="w-4 h-4 text-purple-400" /> {interview.phone}
              </p>
            )}
            {interview.email && (
              <p className="flex items-center gap-1">
                <Mail className="w-4 h-4 text-purple-400" /> {interview.email}
              </p>
            )}
            {interview.email && (
              <a
                href={`mailto:${interview.email}`}
                className="inline-flex items-center gap-2 text-sm text-purple-400 hover:underline"
              >
                <Reply className="w-4 h-4" /> Contactar candidato
              </a>
            )}
            {!interview.reviewed ? (
              <button
                onClick={async () => {
                  try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview/${id}/review`, { method: 'PATCH' });
                    if (res.ok) {
                      toast.success('Entrevista marcada como revisada');
                      setInterview(prev => prev ? { ...prev, reviewed: true } : prev);
                    } else {
                      toast.error('Error al marcar como revisada');
                    }
                  } catch (err) {
                    toast.error('Error al conectar con el servidor');
                  }
                }}
                className="mt-3 text-green-400 hover:underline text-sm"
              >
                ✅ Marcar como revisada
              </button>
            ) : (
              <p className="mt-2 text-green-400 font-semibold">✅ Entrevista revisada</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-zinc-700">
        <button onClick={() => setTab('chat')} className={`pb-2 ${tab === 'chat' ? 'border-b-2 border-purple-400' : 'text-gray-400'}`}>
          <Bot className="inline w-4 h-4 mr-1" /> Chat
        </button>
        <button onClick={() => setTab('profile')} className={`pb-2 ${tab === 'profile' ? 'border-b-2 border-purple-400' : 'text-gray-400'}`}>
          <User className="inline w-4 h-4 mr-1" /> Perfil
        </button>
        <button onClick={() => setTab('video')} className={`pb-2 ${tab === 'video' ? 'border-b-2 border-purple-400' : 'text-gray-400'}`}>
          <Video className="inline w-4 h-4 mr-1" /> Video
        </button>
      </div>

      {/* Contenido dinámico */}
      <div className="mt-6">
        {tab === 'chat' && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            {interview.messages.map((msg, i) => renderMessage(msg, i))}
          </div>
        )}
        {tab === 'profile' && (
          <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-700">
            {summary ? (
              <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                <ReactMarkdown>{summary}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-gray-400">No se generó resumen del perfil.</p>
            )}
          </div>
        )}
        {tab === 'video' && (
          <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-700 flex justify-center">
            {interview.videoUrl ? (
              <div className="max-w-3xs w-full bg-zinc-800 rounded-2xl p-2 shadow-md">
                <video
                  controls
                  src={`${uploadsUrl}${interview.videoUrl}`}
                  className="rounded-xl w-full"
                  style={{ height: 'auto' }}
                />
              </div>
            ) : (
              <p className="text-gray-400">No se subió un video de presentación.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
