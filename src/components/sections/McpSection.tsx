import React, { useState } from 'react';
import { ArrowLeftRight, Database, FolderGit2, Globe, HardDrive, Server } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';

interface McpServerNode {
  id: string;
  name: string;
  icon: React.ReactNode;
  toolName: string;
  sampleArgs: Record<string, string>;
  sampleResult: { ru: string; en: string };
}

const MCP_SERVERS: McpServerNode[] = [
  {
    id: 'fs',
    name: 'Filesystem MCP',
    icon: <HardDrive className="w-4 h-4 text-sky-400" />,
    toolName: 'fs/read_file',
    sampleArgs: { path: '/src/engine/attention.ts' },
    sampleResult: {
      ru: 'Прочитано 118 строк кода (Scaled Dot-Product Attention).',
      en: 'Read 118 lines of code (Scaled Dot-Product Attention).',
    },
  },
  {
    id: 'github',
    name: 'GitHub MCP',
    icon: <FolderGit2 className="w-4 h-4 text-indigo-400" />,
    toolName: 'github/list_prs',
    sampleArgs: { repo: 'synapse/core', state: 'open' },
    sampleResult: {
      ru: 'Найдено 2 открытых PR: #42 FlashAttention-3, #45 RoPE scaling.',
      en: 'Found 2 open PRs: #42 FlashAttention-3, #45 RoPE scaling.',
    },
  },
  {
    id: 'postgres',
    name: 'PostgreSQL MCP',
    icon: <Database className="w-4 h-4 text-emerald-400" />,
    toolName: 'pg/query_vectors',
    sampleArgs: { table: 'embeddings', top_k: '5' },
    sampleResult: {
      ru: 'Возвращено 5 ближайших векторов за 3.2 мс (pgvector HNSW).',
      en: 'Returned 5 nearest vectors in 3.2 ms (pgvector HNSW).',
    },
  },
  {
    id: 'web',
    name: 'Web Search MCP',
    icon: <Globe className="w-4 h-4 text-amber-400" />,
    toolName: 'search/docs',
    sampleArgs: { query: 'MCP JSON-RPC 2.0 spec' },
    sampleResult: {
      ru: 'Получена актуальная спецификация tools/list и tools/call.',
      en: 'Fetched latest tools/list and tools/call specification.',
    },
  },
];

export const McpSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [activeServerId, setActiveServerId] = useState<string>('postgres');
  const [method, setMethod] = useState<'tools/list' | 'tools/call'>('tools/call');

  const activeServer = MCP_SERVERS.find((s) => s.id === activeServerId) || MCP_SERVERS[0];

  const jsonPayload =
    method === 'tools/list'
      ? {
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/list',
          params: {},
        }
      : {
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/call',
          params: {
            name: activeServer.toolName,
            arguments: activeServer.sampleArgs,
          },
        };

  return (
    <section id="mcp" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.mcp.eyebrow)}
          title={t(translations.sections.mcp.title)}
          subtitle={t(translations.sections.mcp.subtitle)}
          accent="indigo"
        />

        <div className="obsidian-panel rounded-2xl p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Topology */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-3 gap-3 items-center">
                <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-400/35 text-center">
                  <div className="text-[10px] font-mono text-sky-300 mb-1">HOST</div>
                  <div className="text-xs sm:text-sm font-semibold text-white">SYNAPSE LLM</div>
                </div>

                <div className="flex flex-col items-center gap-1 text-emerald-300">
                  <ArrowLeftRight className="w-5 h-5 animate-pulse" />
                  <span className="text-[10px] font-mono">JSON-RPC 2.0</span>
                </div>

                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-400/35 text-center">
                  <div className="text-[10px] font-mono text-indigo-300 mb-1">CLIENT</div>
                  <div className="text-xs sm:text-sm font-semibold text-white">MCP Router</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {MCP_SERVERS.map((srv) => {
                  const isActive = srv.id === activeServerId;
                  return (
                    <button
                      key={srv.id}
                      onClick={() => setActiveServerId(srv.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white/[0.08] border-sky-400/50 shadow-lg shadow-sky-500/10'
                          : 'bg-white/[0.02] border-white/[0.07] hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="flex items-center gap-2 text-xs font-semibold text-white">
                          {srv.icon}
                          {srv.name}
                        </span>
                        <Server className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">{srv.toolName}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live JSON-RPC Inspector */}
            <div className="lg:col-span-5 rounded-xl bg-[#040508]/90 border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">JSON-RPC Wire Inspector</span>
                <div className="flex gap-1.5">
                  {(['tools/list', 'tools/call'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                        method === m
                          ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                          : 'bg-white/[0.03] border-white/[0.07] text-slate-400'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <pre className="p-3 rounded-lg bg-black/50 border border-white/[0.06] text-[11px] font-mono text-sky-200 overflow-x-auto">
                {JSON.stringify(jsonPayload, null, 2)}
              </pre>

              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
                <div className="text-[10px] font-mono text-emerald-400 mb-1">RESPONSE (200 OK)</div>
                {activeServer.sampleResult[lang]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
