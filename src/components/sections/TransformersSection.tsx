import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Box, Cpu, Layers } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';

interface ArchBlock {
  id: string;
  title: string;
  shape: string;
  formula: string;
  color: string;
  desc: { ru: string; en: string };
}

const BLOCKS: ArchBlock[] = [
  {
    id: 'embed',
    title: 'Token + RoPE',
    shape: '[B, T, 4096]',
    formula: 'x = E[tok] · R(θ, m)',
    color: 'border-sky-400/40 bg-sky-500/10 text-sky-200',
    desc: {
      ru: 'Токены преобразуются в векторы, а Rotary Position Embeddings (RoPE) вращают пары координат для кодирования относительной позиции.',
      en: 'Tokens map to embeddings while Rotary Position Embeddings (RoPE) rotate coordinate pairs to encode relative positions.',
    },
  },
  {
    id: 'rmsnorm1',
    title: 'RMSNorm',
    shape: '[B, T, 4096]',
    formula: 'x / √(mean(x²) + ε) · γ',
    color: 'border-slate-400/40 bg-white/[0.05] text-slate-200',
    desc: {
      ru: 'Стабилизирует распределение активаций перед слоем внимания без вычисления среднего (быстрее LayerNorm).',
      en: 'Stabilizes activation magnitudes before attention without computing mean-centering (faster than LayerNorm).',
    },
  },
  {
    id: 'mha',
    title: 'Grouped-Query Attention',
    shape: '[B, 32, T, 128]',
    formula: 'Softmax((QKᵀ)/√d + M)V',
    color: 'border-amber-400/40 bg-amber-500/10 text-amber-200',
    desc: {
      ru: '32 головы внимания с каузальной маской и KV-кэшем обмениваются контекстом между токенами.',
      en: '32 attention heads with causal masking and KV-cache exchange contextual signals across tokens.',
    },
  },
  {
    id: 'swiglu',
    title: 'SwiGLU FFN',
    shape: '[B, T, 14336]',
    formula: '(SiLU(xW₁) ⊙ xW₃)W₂',
    color: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200',
    desc: {
      ru: 'Двухпоточная сеть с вентильной активацией SiLU, где хранится основная часть фактических знаний модели.',
      en: 'Gated feed-forward network with SiLU activation where the majority of factual knowledge is stored.',
    },
  },
  {
    id: 'lmhead',
    title: 'LM Head + Softmax',
    shape: '[B, T, 128256]',
    formula: 'P(w) = Softmax(h · W_vocab)',
    color: 'border-indigo-400/40 bg-indigo-500/10 text-indigo-200',
    desc: {
      ru: 'Проецирует итоговый скрытый вектор на весь словарь из 128k токенов и выдаёт распределение вероятностей.',
      en: 'Projects the final hidden state onto the 128k vocabulary and outputs next-token probabilities.',
    },
  },
];

export const TransformersSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>('mha');
  const [layerCount, setLayerCount] = useState<number>(32);

  const selected = BLOCKS.find((b) => b.id === selectedId) || BLOCKS[0];

  return (
    <section id="transformers" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.transformers.eyebrow)}
          title={t(translations.sections.transformers.title)}
          subtitle={t(translations.sections.transformers.subtitle)}
          accent="indigo"
        />

        <div className="obsidian-panel rounded-2xl p-5 sm:p-6">
          {/* Interactive Pipeline Flow */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Decoder-Only Architecture · N = {layerCount} Layers</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
              <span>{lang === 'ru' ? 'Глубина стека:' : 'Stack depth:'}</span>
              {[12, 32, 80].map((n) => (
                <button
                  key={n}
                  onClick={() => setLayerCount(n)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                    layerCount === n
                      ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                      : 'bg-white/[0.03] border-white/[0.07] text-slate-400'
                  }`}
                >
                  {n}L
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 my-6 items-stretch">
            {BLOCKS.map((blk, idx) => {
              const isActive = blk.id === selectedId;
              return (
                <div key={blk.id} className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ y: -2 }}
                    onClick={() => setSelectedId(blk.id)}
                    className={`w-full h-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      blk.color
                    } ${isActive ? 'ring-2 ring-white/50 shadow-lg' : 'opacity-80 hover:opacity-100'}`}
                  >
                    <div className="text-[10px] font-mono opacity-75 mb-1">
                      0{idx + 1} · MODULE
                    </div>
                    <div className="text-sm font-semibold text-white mb-2">{blk.title}</div>
                    <div className="text-[11px] font-mono opacity-85">{blk.shape}</div>
                  </motion.button>
                  {idx < BLOCKS.length - 1 && (
                    <ArrowRight className="hidden md:block w-4 h-4 text-slate-600 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Module Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-xl bg-[#040508]/85 border border-white/[0.08] p-5">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-mono text-indigo-300 mb-2">
                <Box className="w-4 h-4" />
                <span>{selected.title}</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                {selected.desc[lang]}
              </p>
              <div className="inline-block px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-emerald-300">
                {selected.formula}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-slate-500 mb-1">Tensor Shape</div>
                <div className="text-sky-300 font-semibold">{selected.shape}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-slate-500 mb-1">Precision</div>
                <div className="text-emerald-300 font-semibold">BF16 / FP8</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-slate-500 mb-1">Active Layers</div>
                <div className="text-indigo-300 font-semibold">{layerCount}× Residual</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-slate-500 mb-1 flex items-center gap-1">
                  <Cpu className="w-3 h-3" /> Kernel
                </div>
                <div className="text-amber-300 font-semibold">FlashAttention-3</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
