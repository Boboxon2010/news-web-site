'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import SitePreferences from '@/components/SitePreferences';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuth, setIsAuth] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname.includes('/admin/login')) {
      setIsLoading(false);
      return;
    }

    fetch('/api/auth/session', { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error('Unauthorized');
        setIsAuth(true);
      })
      .catch(() => router.replace('/admin/login'))
      .finally(() => setIsLoading(false));
  }, [pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600"></div>
      </div>
    );
  }

  if (pathname.includes('/admin/login')) {
    return (
      <>
        <div className="fixed right-4 top-4 z-50 rounded-full bg-slate-900 p-1 shadow-lg">
          <SitePreferences compact />
        </div>
        {children}
      </>
    );
  }

  if (!isAuth) return null;

  return (
    <div className="admin-shell min-h-screen flex flex-col lg:flex-row bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 bg-slate-900 text-white px-4 py-3 border-b border-slate-800 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((open) => !open)}
            aria-label={mobileNavOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileNavOpen}
            className="p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileNavOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          <span className="text-lg font-black tracking-wider truncate">
            <span className="text-blue-500">IIV</span> ADMIN
          </span>
        </div>
        <SitePreferences compact />
      </header>

      {/* Mobile Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden fixed inset-0 z-30 bg-slate-950/60"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-slate-900 text-slate-300 flex flex-col shadow-2xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 p-4 text-xl font-black tracking-wider text-white">
          <span><span className="text-blue-500">IIV</span> ADMIN</span>
          <div className="hidden lg:block">
            <SitePreferences compact />
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Menyuni yopish"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-base"
          >
            ✕
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-2">
            {[
              { name: 'Dashboard (Statistika)', path: '/admin', icon: '📊' },
              { name: 'Yangiliklar', path: '/admin/news', icon: '📰' },
              { name: 'Rahbariyat', path: '/admin/leaders', icon: '👥' },
              { name: 'Murojaatlar', path: '/admin/messages', icon: '✉️' },
              { name: 'Sozlamalar', path: '/admin/settings', icon: '⚙️' }
            ].map((item) => {
              const isActive = pathname === item.path;
              return (
                <li key={item.path}>
                  <Link href={item.path} onClick={() => setMobileNavOpen(false)} className={`flex items-center gap-3 px-6 py-3 font-medium transition-all ${isActive ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' : 'hover:bg-slate-800 hover:text-white'}`}>
                    <span>{item.icon}</span> {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.replace('/admin/login'); router.refresh(); }} className="w-full py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors font-bold text-sm flex items-center justify-center gap-2">
            🚪 Tizimdan chiqish
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
