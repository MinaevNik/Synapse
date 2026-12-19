import React, { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';
import { tokenizeText } from '../../engine/tokenizer';
import {
  ATTENTION_HEADS,
  computeAttentionMatrix,
  type AttentionHeadId,
} from '../../engine/attention';

const PRESET_SENTENCES = {
  ru: [
    'Нейросеть читает текст, потому что она ищет связи',
    'Трансформер строит контекст через матрицу внимания',
  ],
  en: [
    'The model reads the text because it finds links',
    'Transformers build context via the attention matrix',
  ],
};

export const AttentionSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [sentence, setSentence] = useState(PRESET_SENTENCES[lang][0]);
  const [head, setHead] = useState<AttentionHeadId>('coreference');
  const [causalMask, setCausalMask] = useState(true);
  const [hoveredCell, setHoveredCell] = useState<{ i: number; j: number } | null>(null);

  const tokens = useMemo(() => tokenizeText(sentence).slice(0, 10), [sentence]);
  const { weights, rawScores } = useMemo(
    () => computeAttentionMatrix(tokens, head, causalMask),
    [tokens, head, causalMask]
  );

  const activeHeadMeta = ATTENTION_HEADS.find((h) => h.id === head)!;

  return (
    <section id="attention" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.attention.eyebrow)}
          title={t(translations.sections.attention.title)}
          subtitle={t(translations.sections.attention.subtitle)}
          accent="amber"
        />

        <div className="obsidian-panel rounded-2xl p-5 sm:p-6">
          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div className="flex-1 space-y-2">
              <input
                type="text"
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040508]/90 border border-white/[0.1] focus:border-amber-400/50 focus:outline-none text-sm text-white"
              />
              <div className="flex flex-wrap gap-2">
                {PRESET_SENTENCES[lang].map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSentence(p)}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-300 cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ATTENTION_HEADS.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setHead(h.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono border cursor-pointer transition-colors ${
                    head === h.id
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      : 'bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white'
                  }`}
                >
                  {h.name[lang]}
                </button>
              ))}

              <button
                onClick={() => setCausalMask((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border cursor-pointer ${
                  causalMask
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-white/[0.03] border-white/[0.07] text-slate-400'
                }`}
              >
                {causalMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>Causal Mask</span>
              </button>
            </div>
          </div>

          <p className="text-xs font-mono text-slate-400 mt-4 mb-5">
            {activeHeadMeta.desc[lang]}
          </p>

          {/* Heatmap Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 overflow-x-auto">
              <div className="inline-block min-w-full">
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `96px repeat(${tokens.length}, minmax(38px, 1fr))`,
                  }}
                >
                  <div className="text-[10px] font-mono text-slate-500 flex items-end pb-1">
                    Q \ K
                  </div>
                  {tokens.map((tok, j) => (
                    <div
                      key={j}
                      className="text-[10px] font-mono text-slate-300 text-center truncate px-1 pb-1"
                      title={tok.text}
                    >
                      {tok.display}
                    </div>
                  ))}

                  {tokens.map((rowTok, i) => (
                    <React.Fragment key={i}>
                      <div
                        className="text-[11px] font-mono text-slate-300 truncate pr-2 flex items-center justify-end"
                        title={rowTok.text}
                      >
                        {rowTok.display}
                      </div>
                      {tokens.map((_, j) => {
                        const w = weights[i]?.[j] ?? 0;
                        const masked = causalMask && j > i;
                        const isHovered = hoveredCell?.i === i && hoveredCell?.j === j;
                        return (
                          <div
                            key={j}
                            onMouseEnter={() => setHoveredCell({ i, j })}
                            onMouseLeave={() => setHoveredCell(null)}
                            style={{
                              backgroundColor: masked
                                ? 'rgba(15, 23, 42, 0.4)'
                                : `rgba(245, 158, 11, ${0.06 + w * 0.88})`,
                            }}
                            className={`h-9 rounded-md border flex items-center justify-center text-[10px] font-mono transition-transform ${
                              isHovered
                                ? 'border-white scale-105 z-10'
                                : 'border-white/[0.06]'
                            } ${masked ? 'text-slate-600' : w > 0.35 ? 'text-slate-950 font-semibold' : 'text-slate-200'}`}
                          >
                            {masked ? '—' : `${(w * 100).toFixed(0)}`}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Math Breakdown */}
            <div className="lg:col-span-4 rounded-xl bg-[#040508]/85 border border-white/[0.08] p-4 space-y-3 text-xs font-mono">
              <div className="text-amber-300 font-semibold">
                Attention(Q, K, V) = Softmax(QKᵀ / √d_k)V
              </div>
              {hoveredCell ? (
                <div className="space-y-2 pt-2 border-t border-white/[0.07]">
                  <div className="text-slate-300">
                    Query: <span className="text-sky-300">{tokens[hoveredCell.i]?.display}</span>
                  </div>
                  <div className="text-slate-300">
                    Key: <span className="text-emerald-300">{tokens[hoveredCell.j]?.display}</span>
                  </div>
                  <div className="text-slate-300">
                    Raw Score (QKᵀ/√d):{' '}
                    <span className="text-white">
                      {causalMask && hoveredCell.j > hoveredCell.i
                        ? '-∞ (masked)'
                        : rawScores[hoveredCell.i]?.[hoveredCell.j]}
                    </span>
                  </div>
                  <div className="text-slate-300">
                    Softmax Weight:{' '}
                    <span className="text-amber-300 font-semibold">
                      {((weights[hoveredCell.i]?.[hoveredCell.j] ?? 0) * 100).toFixed(2)}%
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-slate-500 pt-2 border-t border-white/[0.07]">
                  {lang === 'ru'
                    ? 'Наведите на любую ячейку матрицы, чтобы увидеть расчёт весов Q·Kᵀ.'
                    : 'Hover any matrix cell to inspect the Q·Kᵀ weight calculation.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
