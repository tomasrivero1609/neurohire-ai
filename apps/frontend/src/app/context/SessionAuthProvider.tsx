'use client';
import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';

export default function SessionAuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      refetchOnWindowFocus={false} // 👈 evita los GET cada vez que volvés de una pestaña
      refetchInterval={0}         // 👈 evita polling cada X segundos
    >
      {children}
    </SessionProvider>
  );
}
