'use client';

import { useSiteSettings } from '@/hooks/useSiteSettings';
import ContactAction from '@/components/ContactAction';
import AddressLink from '@/components/AddressLink';

export default function Footer() {
  const settings = useSiteSettings();

  return (
    <footer className="bg-slate-900 text-slate-200 border-t border-slate-800 py-8 sm:py-10 px-4 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 text-sm">
        <div className="min-w-0">
          <h4 className="font-extrabold text-amber-400 text-base mb-3">📍 Manzilimiz</h4>
          <p className="text-slate-300 leading-relaxed break-words"><AddressLink address={settings.address} className="hover:text-amber-400 hover:underline" /></p>
          {settings.postalCode && <p className="text-xs text-slate-400 mt-2 font-mono">Pochta indeksi: {settings.postalCode}</p>}
        </div>

        <div className="min-w-0">
          <h4 className="font-extrabold text-amber-400 text-base mb-3">📞 Bog'lanish</h4>
          {settings.phone && <p className="text-slate-300 break-words">Telefon: <span className="font-semibold text-white"><ContactAction kind="phone" value={settings.phone} /></span></p>}
          {settings.email && <p className="text-slate-300 mt-1 break-all">Elektron pochta: <span className="font-semibold text-white"><ContactAction kind="email" value={settings.email} /></span></p>}
        </div>

        <div className="min-w-0 sm:col-span-2 md:col-span-1">
          <h4 className="font-extrabold text-amber-400 text-base mb-3">⏰ Ish Rejimi</h4>
          {settings.workingHours && <p className="text-slate-300 break-words">{settings.workingHours}</p>}
          <p className="text-xs text-slate-400 mt-3 leading-relaxed">
            © {new Date().getFullYear()} O'zbekiston Respublikasi Ichki ishlar vazirligi Xorazm akademik litseyi. Barcha huquqlar himoyalangan.
          </p>
          <a
            href="https://boboxon2010.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-xs text-slate-400 underline decoration-slate-600 underline-offset-2 transition-colors hover:text-amber-400"
          >
            Developer bilan tanishish
          </a>
        </div>
      </div>
    </footer>
  );
}
