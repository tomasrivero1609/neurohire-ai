'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Loader2, User, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import { useParams } from 'next/navigation';

export default function ChatEntrevista() {
  const { slug } = useParams();
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'assistant',
      content:
        '¡Hola! Soy NeuroHire AI. Antes de comenzar, necesito tus datos personales: nombre completo, edad, teléfono y email.',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [jobEntryId, setJobEntryId] = useState<string | null>(null);
  const [entrevistaFinalizada, setEntrevistaFinalizada] = useState(false);
  const [entrevistaGuardada, setEntrevistaGuardada] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  useEffect(() => {
    const fetchJobEntry = async () => {
      if (!slug) return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-entry/${slug}`);
        const data = await res.json();
        setJobEntryId(data.id);
      } catch (err) {
        console.error('Error cargando el puesto:', err);
      }
    };

    fetchJobEntry();
  }, [slug]);

  useEffect(() => {
    const last = chatHistory.at(-1);
    if (
      last?.role === 'assistant' &&
      last.content.includes('La entrevista ha concluido. Muchas gracias por tu tiempo.') &&
      !entrevistaGuardada
    ) {
      guardarEntrevista();
      setEntrevistaFinalizada(true);
      setEntrevistaGuardada(true);
    }
  }, [chatHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newHistory = [...chatHistory, { role: 'user', content: message }];
    setChatHistory(newHistory);
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newHistory }),
      });
      const data = await res.json();
      setChatHistory([...newHistory, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setChatHistory([
        ...newHistory,
        { role: 'assistant', content: 'Ocurrió un error al procesar tu respuesta. Intenta de nuevo.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const extractDataFromChat = () => {
    const userMessages = chatHistory.filter((m) => m.role === 'user').map((m) => m.content).join(' ');

    const nameMatch =
      userMessages.match(/me llamo ([a-zA-ZáéíóúÁÉÍÓÚñÑ ]+)/i) ||
      userMessages.match(/soy ([a-zA-ZáéíóúÁÉÍÓÚñÑ ]+)/i) ||
      userMessages.match(/^([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)+)/);

    const ageMatch = userMessages.match(/(\d{2}) años/i);
    const phoneMatch = userMessages.match(/(\+?\d{2,4}[\s-]?)?\d{6,12}/);
    const emailMatch = userMessages.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

    return {
      candidate: nameMatch ? nameMatch[1].trim() : null,
      age: ageMatch ? parseInt(ageMatch[1]) : null,
      phone: phoneMatch ? phoneMatch[0] : null,
      email: emailMatch ? emailMatch[0] : null,
    };
  };

  const guardarEntrevista = async () => {
    const { candidate, age, phone, email } = extractDataFromChat();
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interview/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate,
          age,
          phone,
          email,
          messages: chatHistory,
          summary: candidateProfile,
          jobEntryId: jobEntryId ?? null,
        }),
      });
      await res.json();
      toast.success('Entrevista guardada exitosamente 🧠', { icon: '💾' });
    } catch (error) {
      toast.error('Error al guardar la entrevista');
    }
  };

  const renderMessage = (msg: { role: string; content: string }, i: number) => {
    const isAssistant = msg.role === 'assistant';
    const contentWithoutAnalysis = isAssistant
      ? msg.content.replace(/🧠 Análisis:.*(\n|$)/, '').trim()
      : msg.content;
  
    const isRecruitmentNote = isAssistant && contentWithoutAnalysis.includes('El equipo de reclutamiento de C&S');
  
    return (
      <div
        key={i}
        className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
      >
        <div className="flex gap-2 items-start">
          {isAssistant && <Bot className="w-5 h-5 mt-1 text-purple-400" />}
          <div
            className={`max-w-[80%] rounded-xl px-4 py-3 text-sm shadow-md whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'bg-purple-600 text-white'
                : isRecruitmentNote
                ? 'bg-green-700 text-white'
                : 'bg-gray-800 text-gray-100'
            }`}
          >
            <ReactMarkdown>{contentWithoutAnalysis}</ReactMarkdown>
          </div>
          {msg.role === 'user' && <User className="w-5 h-5 mt-1 text-purple-300" />}
        </div>
      </div>
    );
  };
  

  const candidateProfile = useMemo(() => {
    const softSkills: string[] = [];
    chatHistory.forEach((msg) => {
      if (msg.role === 'assistant' && msg.content.includes('🧠 Análisis:')) {
        const match = msg.content.match(/🧠 Análisis:\s*(.*)/);
        const analysisPart = match?.[1]?.trim();
        if (analysisPart) softSkills.push(analysisPart);
      }
    });
    return Array.from(new Set(softSkills));
  }, [chatHistory]);

  return (
    <div className="min-h-[calc(100vh-4rem)] pt-20 bg-gradient-to-b from-gray-950 via-black to-gray-900 text-white px-4 pb-6 flex flex-col">
      <div className="w-full flex flex-col flex-1 px-4">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-white">🧠 NeuroHire AI</h1>
          <p className="text-sm text-gray-400">Entrevista asistida por inteligencia artificial</p>
        </header>

        <div className="flex-1 overflow-y-auto max-h-[60vh] space-y-4 pb-4">
          {chatHistory.map((msg, i) => renderMessage(msg, i))}
          <div ref={messagesEndRef} />
        </div>

        {entrevistaFinalizada && (
          <p className="mt-4 text-green-400 text-sm text-center">✅ La entrevista ha finalizado.</p>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2 mt-6">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escribe tu respuesta..."
            className="flex-1 px-4 py-3 rounded-full bg-gray-900 text-white border border-gray-700 focus:outline-none"
            disabled={entrevistaFinalizada}
          />
          <button
            type="submit"
            disabled={loading || entrevistaFinalizada}
            className="px-4 py-3 rounded-full bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
