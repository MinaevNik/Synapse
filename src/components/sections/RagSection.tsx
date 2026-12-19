import React, { useMemo, useState } from 'react';
import { Database, FileText, Search, Sparkles } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';

interface KnowledgeChunk {
  id: number;
  source: string;
  tags: string[];
  ru: string;
  en: string;
}

const KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    id: 1,
    source: 'attention_is_all_you_need.pdf',
    tags: ['attention', 'transformer', 'внимание', 'трансформер', 'softmax', 'query', 'key'],
    ru: 'Механизм Scaled Dot-Product Attention вычисляет веса внимания как Softmax(QKᵀ / √d_k), позволяя модели связывать далёкие токены за O(1) шагов.',
    en: 'Scaled Dot-Product Attention computes weights as Softmax(QKᵀ / √d_k), allowing the model to link distant tokens in O(1) sequential steps.',
  },
  {
    id: 2,
    source: 'rag_architecture_2025.md',
    tags: ['rag', 'vector', 'вектор', 'поиск', 'retrieval', 'база', 'галлюцинац', 'hallucination'],
    ru: 'RAG снижает галлюцинации LLM: запрос превращается в эмбеддинг, по векторной БД (HNSW) ищутся Top-K фрагментов, которые подмешиваются в системный промпт.',
    en: 'RAG reduces LLM hallucinations: the query is embedded, HNSW vector search retrieves Top-K chunks, and they are injected into the prompt context.',
  },
  {
    id: 3,
    source: 'mcp_specification_v1.md',
    tags: ['mcp', 'protocol', 'протокол', 'json-rpc', 'tools', 'инструмент', 'сервер'],
    ru: 'Model Context Protocol (MCP) стандартизирует подключение AI-приложений к внешним ресурсам и инструментам через двунаправленный JSON-RPC 2.0.',
    en: 'Model Context Protocol (MCP) standardizes how AI hosts connect to external resources and tools via bidirectional JSON-RPC 2.0.',
  },
  {
    id: 4,
    source: 'cuda_tensor_cores.tech',
    tags: ['gpu', 'nvidia', 'cuda', 'fp8', 'bf16', 'инференс', 'inference', 'ускорение'],
    ru: 'Тензорные ядра NVIDIA выполняют матричные умножения FMA в форматах BF16 и FP8, ускоряя инференс трансформеров в десятки раз.',
    en: 'NVIDIA Tensor Cores execute fused matrix multiply-accumulate in BF16 and FP8, accelerating transformer inference by orders of magnitude.',
  },
  {
    id: 5,
    source: 'bpe_tokenization.notes',
    tags: ['token', 'bpe', 'токен', 'словарь', 'vocab', 'текст'],
    ru: 'Byte-Pair Encoding (BPE) объединяет частые пары символов в субслова, обеспечивая баланс между размером словаря (~128k) и длиной последовательности.',
    en: 'Byte-Pair Encoding (BPE) merges frequent character pairs into subwords, balancing vocabulary size (~128k) and sequence length.',
  },
  {
    id: 6,
    source: 'react_agents_paper.pdf',
    tags: ['agent', 'react', 'агент', 'thought', 'action', 'планирование'],
    ru: 'Агенты ReAct чередуют внутренние рассуждения (Thought), вызов инструментов (Action) и анализ результата (Observation) до решения задачи.',
    en: 'ReAct agents alternate internal reasoning (Thought), tool execution (Action), and result analysis (Observation) until task completion.',
  },
];

const RAG_PRESETS = {
  ru: [
    'Как RAG уменьшает галлюцинации?',
    'Как работают тензорные ядра и Attention?',
    'Что такое протокол MCP?',
  ],
  en: [
    'How does RAG reduce hallucinations?',
    'How do Tensor Cores and Attention work?',
    'What is the MCP protocol?',
  ],
};

export const RagSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState(RAG_PRESETS[lang][0]);
  const [topK, setTopK] = useState(2);
  const [threshold, setThreshold] = useState(0.35);

  const scoredChunks = useMemo(() => {
    const qWords = query
      .toLowerCase()
      .split(/[\s,?.!]+/)
      .filter((w) => w.length > 2);

    return KNOWLEDGE_BASE.map((chunk) => {
      const text = chunk[lang].toLowerCase();
      let hits = 0;
      for (const qw of qWords) {
        if (text.includes(qw)) hits += 0.28;
        if (chunk.tags.some((tag) => qw.includes(tag) || tag.includes(qw))) hits += 0.36;
      }
      const score = Math.min(0.98, Math.max(0.14, 0.18 + hits));
      return { ...chunk, score };
    }).sort((a, b) => b.score - a.score);
  }, [query, lang]);

  const retrieved = scoredChunks
    .filter((c) => c.score >= threshold)
    .slice(0, topK);

  return (
    <section id="rag" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.rag.eyebrow)}
          title={t(translations.sections.rag.title)}
          subtitle={t(translations.sections.rag.subtitle)}
          accent="cyan"
        />

        <div className="obsidian-panel rounded-2xl p-5 sm:p-6">
          {/* Query + Sliders */}
          <div className="flex flex-col lg:flex-row gap-4 pb-5 border-b border-white/[0.07]">
            <div className="flex-1 space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#040508]/90 border border-white/[0.1] focus:border-sky-400/50 focus:outline-none text-sm text-white"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {RAG_PRESETS[lang].map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuery(p)}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-300 cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs font-mono text-slate-300">
              <label className="flex flex-col gap-1">
                <span>Top-K = {topK}</span>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={topK}
                  onChange={(e) => setTopK(parseInt(e.target.value, 10))}
                  className="w-24 accent-sky-400 cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span>Min Score = {threshold.toFixed(2)}</span>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={threshold}
                  onChange={(e) => setThreshold(parseFloat(e.target.value))}
                  className="w-24 accent-emerald-400 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Vector DB Chunks & Grounded Answer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-2">
                <Database className="w-3.5 h-3.5 text-sky-400" />
                <span>Vector Store (6 Chunks · Cosine Similarity)</span>
              </div>
              {scoredChunks.map((chunk) => {
                const isSelected = retrieved.some((r) => r.id === chunk.id);
                return (
                  <div
                    key={chunk.id}
                    className={`p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-sky-500/10 border-sky-400/45'
                        : 'bg-white/[0.02] border-white/[0.06] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
                      <span className="flex items-center gap-1.5 text-sky-300">
                        <FileText className="w-3 h-3" />
                        [{chunk.id}] {chunk.source}
                      </span>
                      <span
                        className={
                          isSelected ? 'text-emerald-300 font-semibold' : 'text-slate-500'
                        }
                      >
                        sim = {chunk.score.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{chunk[lang]}</p>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="rounded-xl bg-[#040508]/90 border border-white/[0.08] p-4 flex-1">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-300 mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'ru'
                      ? 'Синтезированный ответ с цитатами'
                      : 'Grounded Answer with Citations'}
                  </span>
                </div>

                {retrieved.length > 0 ? (
                  <div className="space-y-3 text-sm text-slate-200 leading-relaxed">
                    <p>
                      {lang === 'ru'
                        ? `На основе ${retrieved.length} найденных фрагментов:`
                        : `Based on ${retrieved.length} retrieved chunks:`}
                    </p>
                    {retrieved.map((r) => (
                      <p key={r.id} className="text-xs text-slate-300 pl-3 border-l-2 border-emerald-400/60">
                        {r[lang]}{' '}
                        <span className="font-mono text-sky-300">[{r.id}]</span>
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-mono text-amber-300">
                    {lang === 'ru'
                      ? 'Ни один чанк не прошёл порог Min Score. Снизьте threshold.'
                      : 'No chunks passed Min Score. Lower the threshold slider.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
