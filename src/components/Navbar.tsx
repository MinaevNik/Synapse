import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Menu, Sparkles, X } from 'lucide-react';
import { translations, useLanguage } from '../i18n/LanguageContext';

interface NavbarProps {
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection }) => {
  const { lang, toggleLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.07] bg-[#040508]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => scrollTo('hero')}
          className="flex items-center gap-3 group text-left shrink-0 cursor-pointer"
        >
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-emerald-500/20 border border-white/15 flex items-center justify-center shadow-lg shadow-sky-500/10 group-hover:border-sky-400/50 transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <circle cx="6" cy="7" r="2" className="fill-sky-400" />
              <circle cx="6" cy="17" r="2" className="fill-indigo-400" />
              <circle cx="18" cy="12" r="2.3" className="fill-emerald-400" />
              <path
                d="M8 7.5L16 11.5M8 16.5L16 12.5M6 9V15"
                stroke="url(#synapseLogoGrad)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="synapseLogoGrad" x1="6" y1="7" x2="18" y2="12" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38BDF8" />
                  <stop offset="1" stopColor="#34D399" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold tracking-tight text-white text-base">SYNAPSE</span>
              <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                v1.0
              </span>
            </div>
            <div className="text-[10px] font-mono tracking-[0.18em] text-slate-400 uppercase">
              {t(translations.nav.brandSubtitle)}
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-0.5 p-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
          {translations.nav.sections.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => scrollTo(sec.id)}
                className={`relative px-2.5 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-white/[0.1] border border-white/[0.12]"
                  />
                )}
                <span className="relative z-10">{sec[lang]}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* RU / EN Switch */}
          <button
            onClick={toggleLang}
            aria-label="Toggle language"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] text-xs font-mono text-slate-200 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span className={lang === 'ru' ? 'text-white font-semibold' : 'text-slate-500'}>RU</span>
            <span className="text-slate-600">/</span>
            <span className={lang === 'en' ? 'text-white font-semibold' : 'text-slate-500'}>EN</span>
          </button>

          <button
            onClick={() => scrollTo('playground')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-500/20 to-emerald-500/20 hover:from-sky-500/30 hover:to-emerald-500/30 border border-sky-400/30 text-xs font-medium text-sky-200 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t(translations.nav.openPlayground)}</span>
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-white/[0.07] bg-[#06080D]/95 backdrop-blur-xl px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {translations.nav.sections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => scrollTo(sec.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium text-left border transition-colors cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-sky-500/15 border-sky-400/40 text-sky-200'
                  : 'bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white'
              }`}
            >
              {sec[lang]}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
