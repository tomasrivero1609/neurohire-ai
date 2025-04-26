'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import { Brain, LogOut, LogIn, User } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { href: '/admin/interviews', label: 'Entrevistas' },
  { href: '/admin/job-entry', label: 'Puestos' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isLoggedIn = status === 'authenticated';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm bg-black/70 shadow-[0_2px_15px_-5px_rgba(128,0,255,0.2)] border-b border-purple-900">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-purple-400 font-bold text-base hover:text-purple-300 transition-all"
        >
          <Brain className="w-5 h-5" />
          <span>NeuroHire AI</span>
        </Link>

        {/* Navegación */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          {isLoggedIn &&
            navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'transition-all hover:text-purple-300',
                  pathname === item.href ? 'text-purple-400' : 'text-gray-300'
                )}
              >
                {item.label}
              </Link>
            ))}

          {isLoggedIn && session?.user?.name && (
            <span className="flex items-center gap-1 text-sm text-purple-300">
              <User className="w-4 h-4" />
              {session.user.name}
            </span>
          )}

          {!isLoggedIn ? (
            <button
              onClick={() => signIn()}
              className="flex items-center gap-2 text-sm text-purple-400 hover:text-white transition"
            >
              <LogIn className="w-4 h-4" />
              Iniciar sesión
            </button>
          ) : (
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex items-center gap-2 text-sm text-red-400 hover:text-white transition"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
