'use client';

export default function SkeletonLoader() {
  return (
    <main className="p-6 text-white bg-black min-h-screen space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="h-8 w-32 bg-zinc-800 rounded" />
        <div className="h-8 w-48 bg-zinc-800 rounded" />
      </div>

      {/* Card de Candidato */}
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="h-4 w-48 bg-zinc-800 rounded" />
            <div className="h-4 w-40 bg-zinc-800 rounded" />
            <div className="h-4 w-32 bg-zinc-800 rounded" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-40 bg-zinc-800 rounded" />
            <div className="h-4 w-36 bg-zinc-800 rounded" />
            <div className="h-4 w-28 bg-zinc-800 rounded" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4">
        <div className="h-8 w-20 bg-zinc-800 rounded" />
        <div className="h-8 w-20 bg-zinc-800 rounded" />
        <div className="h-8 w-20 bg-zinc-800 rounded" />
      </div>

      {/* Contenido dinámico */}
      <div className="mt-6 space-y-4">
        <div className="h-20 bg-zinc-800 rounded" />
        <div className="h-20 bg-zinc-800 rounded" />
        <div className="h-20 bg-zinc-800 rounded" />
      </div>
    </main>
  );
}
