import React from 'react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent?: 'cyan' | 'emerald' | 'indigo' | 'amber';
}

const ACCENT_CLASSES = {
  cyan: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
  emerald: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  indigo: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
  amber: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
};

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  accent = 'cyan',
}) => {
  return (
    <div className="mb-8 md:mb-10">
      <div
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-mono tracking-wider uppercase mb-3 ${ACCENT_CLASSES[accent]}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
        {eyebrow}
      </div>
      <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
        {title}
      </h2>
      <p className="text-slate-400 text-sm sm:text-base max-w-3xl leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
};
