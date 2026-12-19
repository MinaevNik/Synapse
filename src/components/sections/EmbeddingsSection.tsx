import React, { useMemo, useState } from 'react';
import { Compass, Plus, RotateCw, Search, Sparkles } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';
import {
  ARITHMETIC_PRESETS,
  CLUSTER_COLORS,
  EMBEDDING_DATASET,
  findNearestNodes,
  projectCustomWordTo3D,
  type ClusterId,
  type EmbeddingNode,
} from '../../engine/embeddings3d';
import { EmbeddingSpace3D } from '../EmbeddingSpace3D';

export const EmbeddingsSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [nodes, setNodes] = useState<EmbeddingNode[]>(EMBEDDING_DATASET);
  const [selectedNode, setSelectedNode] = useState<EmbeddingNode>(EMBEDDING_DATASET[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRotate, setAutoRotate] = useState(true);
  const [activePresetId, setActivePresetId] = useState<string>('royalty');

  const neighbors = useMemo(() => {
    return findNearestNodes(selectedNode.coords, nodes, [selectedNode.id], 5);
  }, [selectedNode, nodes]);

  const arithmeticResult = useMemo(() => {
    const preset = ARITHMETIC_PRESETS.find((p) => p.id === activePresetId);
    if (!preset) return null;
    const a = nodes.find((n) => n.id === preset.aId);
    const b = nodes.find((n) => n.id === preset.bId);
    const c = nodes.find((n) => n.id === preset.cId);
    if (!a || !b || !c) return null;

    const targetCoords: [number, number, number] = [
      a.coords[0] - b.coords[0] + c.coords[0],
      a.coords[1] - b.coords[1] + c.coords[1],
      a.coords[2] - b.coords[2] + c.coords[2],
    ];
    const nearest = findNearestNodes(targetCoords, nodes, [a.id, b.id, c.id], 1)[0];
    return { a, b, c, result: nearest?.node, score: nearest?.similarity ?? 0 };
  }, [activePresetId, nodes]);

  const handleProjectCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const existing = nodes.find(
      (n) =>
        n.ru.toLowerCase() === trimmed.toLowerCase() ||
        n.en.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      setSelectedNode(existing);
      return;
    }

    const created = projectCustomWordTo3D(trimmed);
    setNodes((prev) => [...prev, created]);
    setSelectedNode(created);
    setSearchQuery('');
  };

  return (
    <section id="embeddings" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.embeddings.eyebrow)}
          title={t(translations.sections.embeddings.title)}
          subtitle={t(translations.sections.embeddings.subtitle)}
          accent="cyan"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 3D WebGL Viewport */}
          <div className="lg:col-span-8 obsidian-panel rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <form onSubmit={handleProjectCustom} className="flex-1 min-w-[240px] flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(translations.sections.embeddings.searchPlaceholder)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#040508]/90 border border-white/[0.1] focus:border-sky-400/50 focus:outline-none text-xs sm:text-sm text-white placeholder:text-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-xs font-medium text-sky-200 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t(translations.sections.embeddings.addWordBtn)}</span>
                </button>
              </form>

              <button
                onClick={() => setAutoRotate((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono cursor-pointer transition-colors ${
                  autoRotate
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-white/[0.04] border-white/[0.08] text-slate-400'
                }`}
              >
                <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
                <span>3D Orbit</span>
              </button>
            </div>

            <EmbeddingSpace3D
              nodes={nodes}
              selectedId={selectedNode.id}
              neighborIds={neighbors.map((n) => n.node.id)}
              arithmeticVector={arithmeticResult}
              autoRotate={autoRotate}
              lang={lang}
              onSelect={setSelectedNode}
            />

            {/* Cluster Legend */}
            <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-white/[0.06]">
              {(Object.keys(CLUSTER_COLORS) as ClusterId[]).map((cid) => (
                <div key={cid} className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: CLUSTER_COLORS[cid] }}
                  />
                  <span>{translations.sections.embeddings.clusters[cid][lang]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Inspector: Nearest Neighbors & Vector Arithmetic */}
          <div className="lg:col-span-4 space-y-4">
            {/* Selected Node & Cosine Neighbors */}
            <div className="obsidian-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-sky-400" />
                  {t(translations.sections.embeddings.nearestTitle)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-400/30 mb-4">
                <div className="text-sm font-semibold text-white">{selectedNode[lang]}</div>
                <div className="text-[11px] font-mono text-sky-300 mt-0.5">
                  vec = [{selectedNode.coords.map((c) => c.toFixed(2)).join(', ')}]
                </div>
              </div>

              <div className="space-y-2">
                {neighbors.map(({ node, similarity }) => (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: CLUSTER_COLORS[node.cluster] }}
                      />
                      <span className="text-xs font-medium text-slate-200">{node[lang]}</span>
                    </div>
                    <span className="text-xs font-mono text-emerald-300">
                      {(similarity * 100).toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Vector Arithmetic */}
            <div className="obsidian-panel rounded-2xl p-5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                {t(translations.sections.embeddings.arithmeticTitle)}
              </h3>

              <div className="space-y-1.5 mb-4">
                {ARITHMETIC_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setActivePresetId(preset.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono border transition-colors cursor-pointer ${
                      activePresetId === preset.id
                        ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                        : 'bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white'
                    }`}
                  >
                    {preset.label[lang]}
                  </button>
                ))}
              </div>

              {arithmeticResult?.result && (
                <div className="p-3 rounded-xl bg-[#040508]/90 border border-amber-500/30">
                  <div className="text-[11px] font-mono text-slate-400 mb-1">
                    {arithmeticResult.a?.[lang]} − {arithmeticResult.b?.[lang]} +{' '}
                    {arithmeticResult.c?.[lang]} ≈
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-amber-300">
                      {arithmeticResult.result[lang]}
                    </span>
                    <span className="text-xs font-mono text-emerald-400">
                      cos = {arithmeticResult.score.toFixed(3)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
