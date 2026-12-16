'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import ContactAction from '@/components/ContactAction';
import AddressLink from '@/components/AddressLink';
import SitePreferences from '@/components/SitePreferences';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const settings = useSiteSettings();

  return (
    <header className="w-full sticky top-0 z-50 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-800 text-white">
      {/* Top Header Bar */}
      <div className="bg-blue-950 dark:bg-slate-900 text-slate-300 text-xs py-2 px-3 sm:px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-1 min-w-0 flex-1 text-left">
            <span className="break-words">📍 <AddressLink address={settings.address || 'Xorazm viloyati, Urganch shahri'} className="hover:text-amber-400" /></span>
            {settings.phone && <span className="hidden md:inline whitespace-nowrap">📞 <ContactAction kind="phone" value={settings.phone} /></span>}
            {settings.email && <span className="hidden lg:inline break-all">✉️ <ContactAction kind="email" value={settings.email} /></span>}
          </div>

          <div className="shrink-0 ml-auto">
            <SitePreferences />
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
          <div className="relative w-10 h-10 sm:w-11 sm:h-11 flex-shrink-0">
            <Image
              src="/images/IIV_logo.png"
              alt="Ichki Ishlar Vazirligi Logotipi"
              fill
              unoptimized
              className="object-contain"
              priority
            />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-[11px] sm:text-sm md:text-base tracking-wide block leading-tight text-white group-hover:text-amber-400 transition-colors break-words">
              ICHKI ISHLAR VAZIRLIGI XORAZM AKADEMIK LITSEYI
            </span>
            <span className="text-[10px] text-slate-400 tracking-wider block truncate">
              Rasmiy Axborot va Yangiliklar Portali
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden xl:flex items-center gap-4 text-xs font-medium 2xl:gap-6 2xl:text-sm shrink-0">
          <Link href="/" className="whitespace-nowrap hover:text-amber-400 transition-colors">Bosh sahifa</Link>
          <Link href="/about" className="whitespace-nowrap hover:text-amber-400 transition-colors">Biz haqimizda</Link>
          <Link href="/news" className="whitespace-nowrap hover:text-amber-400 transition-colors">Yangiliklar</Link>
          <Link href="/admissions" className="whitespace-nowrap hover:text-amber-400 transition-colors">Qabul</Link>
          <Link href="/gallery" className="whitespace-nowrap hover:text-amber-400 transition-colors">Galereya</Link>
          <Link href="/contact" className="whitespace-nowrap hover:text-amber-400 transition-colors">Aloqa</Link>
        </nav>

        {/* Mobile Toggle Button */}
        <button type="button" aria-label={isOpen ? 'Menyuni yopish' : 'Menyuni ochish'} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className="xl:hidden shrink-0 p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800/70 transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="xl:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-1 text-sm max-h-[calc(100vh-5rem)] overflow-y-auto">
          <Link href="/" onClick={() => setIsOpen(false)} className="block py-2.5 px-2 rounded-lg text-slate-200 hover:bg-slate-800/60 hover:text-amber-400">Bosh sahifa</Link>
          <Link href="/about" onClick={() => setIsOpen(false)} className="block py-2.5 px-2 rounded-lg text-slate-200 hover:bg-slate-800/60 hover:text-amber-400">Biz haqimizda</Link>
          <Link href="/news" onClick={() => setIsOpen(false)} className="block py-2.5 px-2 rounded-lg text-slate-200 hover:bg-slate-800/60 hover:text-amber-400">Yangiliklar</Link>
          <Link href="/admissions" onClick={() => setIsOpen(false)} className="block py-2.5 px-2 rounded-lg text-slate-200 hover:bg-slate-800/60 hover:text-amber-400">Qabul</Link>
          <Link href="/gallery" onClick={() => setIsOpen(false)} className="block py-2.5 px-2 rounded-lg text-slate-200 hover:bg-slate-800/60 hover:text-amber-400">Galereya</Link>
          <Link href="/contact" onClick={() => setIsOpen(false)} className="block py-2.5 px-2 rounded-lg text-slate-200 hover:bg-slate-800/60 hover:text-amber-400">Aloqa</Link>
        </div>
      )}
    </header>
  );
}
