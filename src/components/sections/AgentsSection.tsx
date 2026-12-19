import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, CheckCircle2, Play, RotateCcw, Terminal, Wrench } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';

interface AgentStep {
  phase: 'Thought' | 'Action' | 'Observation' | 'Reflection' | 'Answer';
  tool?: string;
  ru: string;
  en: string;
}

interface AgentScenario {
  id: string;
  title: { ru: string; en: string };
  goal: { ru: string; en: string };
  steps: AgentStep[];
}

const SCENARIOS: AgentScenario[] = [
  {
    id: 'perf',
    title: { ru: 'Оптимизация GPU-инференса', en: 'GPU Inference Optimization' },
    goal: {
      ru: 'Проанализируй узкое место latency в сервисе модели и предложи фикс.',
      en: 'Diagnose the latency bottleneck in the model service and propose a fix.',
    },
    steps: [
      {
        phase: 'Thought',
        ru: 'Нужно проверить текущие метрики GPU и утилизацию KV-кэша за последний час.',
        en: 'I need to inspect current GPU metrics and KV-cache utilization over the last hour.',
      },
      {
        phase: 'Action',
        tool: 'PrometheusSQL',
        ru: 'query("avg_over_time(vllm_kv_cache_usage[1h])")',
        en: 'query("avg_over_time(vllm_kv_cache_usage[1h])")',
      },
      {
        phase: 'Observation',
        ru: 'KV-кэш заполнен на 97.4%, наблюдаются частые preemptions батчей.',
        en: 'KV-cache usage is at 97.4% with frequent batch preemptions.',
      },
      {
        phase: 'Reflection',
        ru: 'Проблема в нехватке памяти под длинный контекст. Включение FP8 KV-кэша вдвое снизит нагрузку.',
        en: 'Memory pressure from long contexts is causing stalls. Enabling FP8 KV-cache halves memory footprint.',
      },
      {
        phase: 'Answer',
        ru: 'Рекомендация: активировать --kv-cache-dtype fp8 и увеличить gpu_memory_utilization до 0.92. Ожидаемое снижение P95 latency: -41%.',
        en: 'Recommendation: enable --kv-cache-dtype fp8 and set gpu_memory_utilization=0.92. Expected P95 latency drop: -41%.',
      },
    ],
  },
  {
    id: 'research',
    title: { ru: 'Исследование и код-генерация', en: 'Research & Code Synthesis' },
    goal: {
      ru: 'Найди актуальную спецификацию WebGPU и сгенерируй матричный шейдер.',
      en: 'Look up the latest WebGPU spec and synthesize a matrix compute shader.',
    },
    steps: [
      {
        phase: 'Thought',
        ru: 'Сначала проверю доступность compute shaders и workgroup limits в документации.',
        en: 'First, check compute shader workgroup limits in the official docs.',
      },
      {
        phase: 'Action',
        tool: 'DocsSearch',
        ru: 'search("WebGPU WGSL matmul workgroup_size")',
        en: 'search("WebGPU WGSL matmul workgroup_size")',
      },
      {
        phase: 'Observation',
        ru: 'Лимит maxComputeWorkgroupSizeX = 256, оптимальный тайл 16×16.',
        en: 'Limit maxComputeWorkgroupSizeX = 256; optimal tile size is 16×16.',
      },
      {
        phase: 'Answer',
        ru: 'Готов WGSL compute-шейдер с @workgroup_size(16, 16) и shared memory тайлингом.',
        en: 'Generated WGSL compute shader with @workgroup_size(16, 16) and shared memory tiling.',
      },
    ],
  },
];

const PHASE_STYLES: Record<AgentStep['phase'], string> = {
  Thought: 'border-indigo-400/40 bg-indigo-500/10 text-indigo-200',
  Action: 'border-amber-400/40 bg-amber-500/10 text-amber-200',
  Observation: 'border-sky-400/40 bg-sky-500/10 text-sky-200',
  Reflection: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
  Answer: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
};

export const AgentsSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [visibleSteps, setVisibleSteps] = useState(2);
  const [running, setRunning] = useState(false);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setVisibleSteps((prev) => {
        if (prev >= scenario.steps.length) {
          setRunning(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(id);
  }, [running, scenario.steps.length]);

  const handleRun = () => {
    setVisibleSteps(1);
    setRunning(true);
  };

  return (
    <section id="agents" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.agents.eyebrow)}
          title={t(translations.sections.agents.title)}
          subtitle={t(translations.sections.agents.subtitle)}
          accent="emerald"
        />

        <div className="obsidian-panel rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/[0.07]">
            <div className="flex flex-wrap gap-2">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => {
                    setScenarioId(sc.id);
                    setVisibleSteps(sc.steps.length);
                    setRunning(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                    scenarioId === sc.id
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                      : 'bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white'
                  }`}
                >
                  {sc.title[lang]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-medium text-emerald-200 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{lang === 'ru' ? 'Запустить цикл' : 'Run ReAct Loop'}</span>
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setVisibleSteps(1);
                }}
                className="p-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="my-4 p-3.5 rounded-xl bg-[#040508]/80 border border-white/[0.08] flex items-center gap-3 text-sm">
            <Bot className="w-5 h-5 text-sky-400 shrink-0" />
            <span className="text-slate-200 font-medium">{scenario.goal[lang]}</span>
          </div>

          <div className="space-y-3">
            {scenario.steps.slice(0, visibleSteps).map((step, idx) => (
              <motion.div
                key={`${scenario.id}-${idx}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3.5 rounded-xl border ${PHASE_STYLES[step.phase]}`}
              >
                <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                  <span className="font-semibold flex items-center gap-1.5">
                    {step.phase === 'Action' ? (
                      <Wrench className="w-3.5 h-3.5" />
                    ) : step.phase === 'Answer' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Terminal className="w-3.5 h-3.5" />
                    )}
                    {step.phase}
                  </span>
                  {step.tool && (
                    <span className="px-2 py-0.5 rounded bg-black/40 border border-white/10 text-[10px]">
                      Tool: {step.tool}
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-sm leading-relaxed">{step[lang]}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
