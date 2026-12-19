import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  Cpu,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  StepForward,
} from 'lucide-react';
import { translations, useLanguage } from '../i18n/LanguageContext';
import { tokenizeText } from '../engine/tokenizer';
import { computeAttentionMatrix } from '../engine/attention';
import { applyTopKTopP } from '../engine/math';
import { buildSimulatedGeneration } from '../engine/inferenceSim';

const TOKEN_COLORS = [
  'bg-sky-500/15 border-sky-400/35 text-sky-200',
  'bg-indigo-500/15 border-indigo-400/35 text-indigo-200',
  'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
  'bg-amber-500/15 border-amber-400/35 text-amber-200',
  'bg-teal-500/15 border-teal-400/35 text-teal-200',
  'bg-rose-500/15 border-rose-400/35 text-rose-200',
];

export const HeroPipeline: React.FC = () => {
  const { lang, t } = useLanguage();
  const [prompt, setPrompt] = useState<string>(translations.hero.defaultPrompt[lang]);
  const [activeStage, setActiveStage] = useState<number>(6); // 1..6
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [hoveredTokenIdx, setHoveredTokenIdx] = useState<number | null>(null);
  const [temperature, setTemperature] = useState<number>(0.7);
  const [topP, setTopP] = useState<number>(0.9);
  const [generatedCount, setGeneratedCount] = useState<number>(0);

  // Sync default prompt when user switches language if it still matches the other language's default
  useEffect(() => {
    const other = lang === 'ru' ? 'en' : 'ru';
    if (prompt === translations.hero.defaultPrompt[other]) {
      setPrompt(translations.hero.defaultPrompt[lang]);
    }
  }, [lang, prompt]);

  const tokens = useMemo(() => tokenizeText(prompt).slice(0, 14), [prompt]);
  const attention = useMemo(
    () => computeAttentionMatrix(tokens, 'semantic', true),
    [tokens]
  );
  const generationSteps = useMemo(
    () => buildSimulatedGeneration(prompt, lang),
    [prompt, lang]
  );

  // Auto-play through stages 1..6 and stream tokens
  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setActiveStage((prevStage) => {
        if (prevStage < 6) {
          return prevStage + 1;
        }
        return 6;
      });
      setGeneratedCount((prevCount) => {
        if (activeStage < 5) return 0;
        if (prevCount < generationSteps.length) return prevCount + 1;
        return prevCount;
      });
    }, 340);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeStage, generationSteps.length]);

  const handleRun = () => {
    setActiveStage(1);
    setGeneratedCount(0);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setActiveStage(1);
    setGeneratedCount(0);
  };

  const handleStep = () => {
    setIsPlaying(false);
    if (activeStage < 6) {
      setActiveStage((s) => s + 1);
    } else if (generatedCount < generationSteps.length) {
      setGeneratedCount((c) => c + 1);
    } else {
      setActiveStage(1);
      setGeneratedCount(0);
    }
  };

  const currentGenIdx = Math.min(
    Math.max(0, generatedCount - 1),
    Math.max(0, generationSteps.length - 1)
  );
  const currentStep = generationSteps[currentGenIdx];
  const sampledCandidates = useMemo(() => {
    if (!currentStep) return [];
    return applyTopKTopP(currentStep.candidates, 5, topP, temperature);
  }, [currentStep, topP, temperature]);

  const focusIdx =
    hoveredTokenIdx !== null && hoveredTokenIdx < tokens.length
      ? hoveredTokenIdx
      : Math.max(0, tokens.length - 1);

  return (
    <section
      id="hero"
      className="relative pt-24 pb-16 md:pt-28 md:pb-24 overflow-hidden tech-lines-bg"
    >
      {/* Ambient Optical Glows */}
      <div className="pointer-events-none absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-sky-500/10 blur-[140px]" />
      <div className="pointer-events-none absolute top-40 right-1/5 w-[420px] h-[420px] rounded-full bg-emerald-500/10 blur-[140px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Hero Header */}
        <div className="text-center max-w-4xl mx-auto mb-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-[11px] font-mono tracking-[0.16em] text-sky-300 uppercase mb-5"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {t(translations.hero.badge)}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.08] mb-5"
          >
            {t(translations.hero.title)}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            {t(translations.hero.subtitle)}
          </motion.p>
        </div>

        {/* Main Interactive Console */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="obsidian-panel rounded-2xl p-4 sm:p-6"
        >
          {/* Prompt Input Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 pb-5 border-b border-white/[0.07]">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-mono tracking-wider text-slate-400 uppercase">
                  {t(translations.hero.promptLabel)}
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {tokens.length} tokens · d_model = 4096 · 12 layers
                </span>
              </div>
              <input
                type="text"
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setGeneratedCount(0);
                  setActiveStage(6);
                  setIsPlaying(true);
                }}
                placeholder={t(translations.hero.defaultPrompt)}
                className="w-full px-4 py-3 rounded-xl bg-[#040508]/90 border border-white/[0.1] focus:border-sky-400/60 focus:outline-none text-sm sm:text-base text-white font-medium placeholder:text-slate-600 transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:pt-5">
              <button
                onClick={() => (isPlaying ? setIsPlaying(false) : handleRun())}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-slate-950 font-semibold text-xs sm:text-sm transition-all shadow-lg shadow-sky-500/20 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? t(translations.hero.pauseBtn) : t(translations.hero.runBtn)}</span>
              </button>

              <button
                onClick={handleStep}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-mono text-slate-200 transition-colors cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5 text-sky-400" />
                <span>{t(translations.hero.stepBtn)}</span>
              </button>

              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-mono text-slate-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t(translations.hero.resetBtn)}</span>
              </button>
            </div>
          </div>

          {/* Preset Chips */}
          <div className="flex flex-wrap items-center gap-2 py-3.5 border-b border-white/[0.06]">
            <span className="text-[11px] font-mono text-slate-500 mr-1">PRESETS:</span>
            {translations.hero.presets.map((preset, i) => (
              <button
                key={i}
                onClick={() => {
                  setPrompt(preset[lang]);
                  setActiveStage(1);
                  setGeneratedCount(0);
                  setIsPlaying(true);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                  prompt === preset[lang]
                    ? 'bg-sky-500/15 border-sky-400/40 text-sky-200'
                    : 'bg-white/[0.03] border-white/[0.06] text-slate-400 hover:text-slate-200 hover:border-white/15'
                }`}
              >
                {preset[lang]}
              </button>
            ))}
          </div>

          {/* Stage Selector Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 my-5">
            {translations.hero.stages.map((st) => {
              const reached = activeStage >= st.id;
              const isCurrent = activeStage === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveStage(st.id);
                    if (st.id === 6 && generatedCount === 0) {
                      setGeneratedCount(generationSteps.length);
                    }
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-sky-500/15 border-sky-400/50 shadow-md shadow-sky-500/10'
                      : reached
                      ? 'bg-white/[0.04] border-white/[0.1] hover:border-white/20'
                      : 'bg-white/[0.015] border-white/[0.05] opacity-55'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-white truncate">
                      {st.title[lang]}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isCurrent
                          ? 'bg-emerald-400 animate-ping'
                          : reached
                          ? 'bg-sky-400'
                          : 'bg-slate-600'
                      }`}
                    />
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate">
                    {st.short[lang]}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 6-Stage Real-Time Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Stage 1: Tokenization */}
            <div
              className={`lg:col-span-6 obsidian-card rounded-xl p-4 transition-opacity ${
                activeStage >= 1 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-sky-300 font-mono">
                  01 · {t(translations.hero.stages[0].title)}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {tokens.length} BPE tokens
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[68px] items-start">
                {tokens.map((tok, idx) => (
                  <button
                    key={`${tok.id}-${idx}`}
                    onMouseEnter={() => setHoveredTokenIdx(idx)}
                    onMouseLeave={() => setHoveredTokenIdx(null)}
                    className={`group px-2 py-1 rounded-lg border text-xs font-mono transition-transform hover:-translate-y-0.5 cursor-default ${
                      TOKEN_COLORS[tok.colorIndex]
                    } ${hoveredTokenIdx === idx ? 'ring-1 ring-white/60' : ''}`}
                  >
                    <span>{tok.display}</span>
                    <span className="ml-1.5 text-[10px] opacity-65">#{tok.id}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Stage 2: Vector Embeddings */}
            <div
              className={`lg:col-span-6 obsidian-card rounded-xl p-4 transition-opacity ${
                activeStage >= 2 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-indigo-300 font-mono">
                  02 · {t(translations.hero.stages[1].title)}
                </span>
                <a
                  href="#embeddings"
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-sky-400 hover:text-sky-300"
                >
                  <span>3D Space</span>
                  <ArrowDownRight className="w-3 h-3" />
                </a>
              </div>
              <div className="space-y-1.5 max-h-[92px] overflow-y-auto pr-1">
                {tokens.slice(0, 5).map((tok, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="w-20 truncate text-slate-300">{tok.display}</span>
                    <div className="flex-1 grid grid-cols-16 gap-0.5 h-3.5">
                      {tok.vectorPreview.map((v, vi) => {
                        const intensity = Math.min(1, Math.abs(v) * 1.4);
                        const bg =
                          v >= 0
                            ? `rgba(56, 189, 248, ${0.15 + intensity * 0.85})`
                            : `rgba(129, 140, 248, ${0.15 + intensity * 0.85})`;
                        return (
                          <div
                            key={vi}
                            className="rounded-[2px]"
                            style={{ backgroundColor: bg }}
                            title={`dim[${vi}] = ${v}`}
                          />
                        );
                      })}
                    </div>
                    <span className="text-[10px] text-slate-500 w-14 text-right">
                      [{tok.vectorPreview[0].toFixed(2)},..]
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 3: Attention Links */}
            <div
              className={`lg:col-span-6 obsidian-card rounded-xl p-4 transition-opacity ${
                activeStage >= 3 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-amber-300 font-mono">
                  03 · {t(translations.hero.stages[2].title)}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {lang === 'ru' ? 'Наведите на токен' : 'Hover a token'}
                </span>
              </div>
              <div className="relative pt-2">
                <svg viewBox="0 0 600 90" className="w-full h-20 overflow-visible">
                  {tokens.slice(0, 10).map((_, j) => {
                    const row = attention.weights[focusIdx] || [];
                    const w = row[j] || 0;
                    if (j > focusIdx || w < 0.04) return null;
                    const n = Math.min(tokens.length, 10);
                    const x1 = ((focusIdx + 0.5) / n) * 600;
                    const x2 = ((j + 0.5) / n) * 600;
                    const midX = (x1 + x2) / 2;
                    const arcHeight = Math.max(16, Math.abs(x1 - x2) * 0.35);
                    return (
                      <path
                        key={j}
                        d={`M ${x1} 82 Q ${midX} ${82 - arcHeight} ${x2} 82`}
                        fill="none"
                        stroke={j === focusIdx ? '#34D399' : '#F59E0B'}
                        strokeOpacity={Math.min(0.95, 0.2 + w * 1.3)}
                        strokeWidth={1 + w * 4.5}
                      />
                    );
                  })}
                </svg>
                <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(tokens.length, 10)}, minmax(0, 1fr))` }}>
                  {tokens.slice(0, 10).map((tok, idx) => {
                    const w = (attention.weights[focusIdx] || [])[idx] || 0;
                    return (
                      <button
                        key={idx}
                        onMouseEnter={() => setHoveredTokenIdx(idx)}
                        className={`px-1 py-1 rounded text-[10px] font-mono truncate border text-center cursor-pointer ${
                          idx === focusIdx
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : 'bg-white/[0.03] border-white/[0.07] text-slate-300'
                        }`}
                      >
                        <div>{tok.display}</div>
                        <div className="text-[9px] text-amber-300/80">{(w * 100).toFixed(0)}%</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Stage 4: Neural Network Layers */}
            <div
              className={`lg:col-span-6 obsidian-card rounded-xl p-4 transition-opacity ${
                activeStage >= 4 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-emerald-300 font-mono flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  04 · {t(translations.hero.stages[3].title)}
                </span>
                <span className="text-[11px] font-mono text-emerald-400/90">
                  RMSNorm → MHA → SwiGLU
                </span>
              </div>
              <div className="grid grid-cols-12 gap-1.5 items-end h-20 pt-2">
                {Array.from({ length: 12 }).map((_, layerIdx) => {
                  const active = activeStage >= 4;
                  const heightPct = 42 + ((layerIdx * 19 + tokens.length * 7) % 55);
                  return (
                    <div key={layerIdx} className="flex flex-col items-center gap-1 h-full justify-end">
                      <motion.div
                        animate={{
                          height: active ? `${heightPct}%` : '18%',
                          opacity: active ? 1 : 0.35,
                        }}
                        transition={{ duration: 0.45, delay: layerIdx * 0.03 }}
                        className="w-full rounded-t bg-gradient-to-t from-sky-500/40 via-emerald-400/60 to-emerald-300 border border-emerald-400/30"
                      />
                      <span className="text-[9px] font-mono text-slate-500">L{layerIdx + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stage 5: Next-Token Probabilities */}
            <div
              className={`lg:col-span-6 obsidian-card rounded-xl p-4 transition-opacity ${
                activeStage >= 5 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-sky-300 font-mono flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  05 · {t(translations.hero.stages[4].title)}
                </span>
                <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                  <label className="flex items-center gap-1.5">
                    <span>T={temperature.toFixed(1)}</span>
                    <input
                      type="range"
                      min="0.1"
                      max="1.8"
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-16 accent-sky-400 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>P={topP.toFixed(2)}</span>
                    <input
                      type="range"
                      min="0.2"
                      max="1.0"
                      step="0.05"
                      value={topP}
                      onChange={(e) => setTopP(parseFloat(e.target.value))}
                      className="w-16 accent-emerald-400 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                {sampledCandidates.slice(0, 5).map((cand, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs font-mono">
                    <span
                      className={`w-28 truncate px-1.5 py-0.5 rounded ${
                        idx === 0
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                          : cand.kept
                          ? 'text-slate-200'
                          : 'text-slate-500 line-through'
                      }`}
                    >
                      {cand.token}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-white/[0.05] overflow-hidden">
                      <motion.div
                        animate={{ width: `${Math.max(3, cand.prob * 100)}%` }}
                        transition={{ duration: 0.25 }}
                        className={`h-full rounded-full ${
                          idx === 0
                            ? 'bg-gradient-to-r from-sky-400 to-emerald-400'
                            : cand.kept
                            ? 'bg-sky-500/50'
                            : 'bg-slate-700'
                        }`}
                      />
                    </div>
                    <span className="w-12 text-right text-[11px] text-slate-300">
                      {(cand.prob * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 6: Autoregressive Response Generation */}
            <div
              className={`lg:col-span-6 obsidian-card rounded-xl p-4 flex flex-col justify-between transition-opacity ${
                activeStage >= 6 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-emerald-300 font-mono flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  06 · {t(translations.hero.stages[5].title)}
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {generatedCount}/{generationSteps.length} tok · 48.4 tok/s
                </span>
              </div>

              <div className="min-h-[108px] rounded-lg bg-[#040508]/80 border border-white/[0.07] p-3 text-sm leading-relaxed text-slate-100">
                {generationSteps.slice(0, generatedCount).map((step, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, backgroundColor: 'rgba(52, 211, 153, 0.3)' }}
                    animate={{ opacity: 1, backgroundColor: 'rgba(52, 211, 153, 0)' }}
                    transition={{ duration: 0.45 }}
                    className="rounded px-0.5"
                  >
                    {step.chosenToken}
                  </motion.span>
                ))}
                {isPlaying && activeStage === 6 && generatedCount < generationSteps.length && (
                  <span className="inline-block w-2 h-4 ml-1 align-middle bg-emerald-400 animate-pulse" />
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
