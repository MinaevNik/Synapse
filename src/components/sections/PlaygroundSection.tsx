import React, { useMemo, useState } from 'react';
import { KeyRound, Send, Settings2, Sparkles } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';
import { tokenizeText } from '../../engine/tokenizer';
import { applyTopKTopP } from '../../engine/math';
import { buildSimulatedGeneration } from '../../engine/inferenceSim';
import { callExternalLlm, type LlmProvider } from '../../engine/llmClient';

export const PlaygroundSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [prompt, setPrompt] = useState(
    lang === 'ru'
      ? 'Объясни разницу между RAG и Fine-Tuning за 3 шага'
      : 'Explain the difference between RAG and Fine-Tuning in 3 steps'
  );
  const [provider, setProvider] = useState<LlmProvider>('local');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-4o-mini');
  const [temperature, setTemperature] = useState(0.7);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(0.9);
  const [showApiPanel, setShowApiPanel] = useState(false);

  const [output, setOutput] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const tokens = useMemo(() => tokenizeText(prompt), [prompt]);
  const simSteps = useMemo(() => buildSimulatedGeneration(prompt, lang), [prompt, lang]);
  const sampled = useMemo(() => {
    const first = simSteps[0];
    return first ? applyTopKTopP(first.candidates, topK, topP, temperature) : [];
  }, [simSteps, topK, topP, temperature]);

  const handleGenerate = async () => {
    setErrorMsg(null);
    if (provider === 'local' || !apiKey.trim()) {
      setOutput(simSteps.map((s) => s.chosenToken).join(''));
      return;
    }

    setLoading(true);
    try {
      const text = await callExternalLlm(
        prompt,
        { provider, apiKey, model, temperature, topP },
        lang
      );
      setOutput(text);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'API request failed';
      setErrorMsg(msg);
      // Graceful fallback to local engine
      setOutput(simSteps.map((s) => s.chosenToken).join(''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="playground" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.playground.eyebrow)}
          title={t(translations.sections.playground.title)}
          subtitle={t(translations.sections.playground.subtitle)}
          accent="emerald"
        />

        <div className="obsidian-panel rounded-2xl p-5 sm:p-6 space-y-5">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={`px-2.5 py-1 rounded-lg border ${
                  provider === 'local' || !apiKey.trim()
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                }`}
              >
                Engine:{' '}
                {provider === 'local' || !apiKey.trim()
                  ? 'Local Instant Engine'
                  : `${provider.toUpperCase()} (${model})`}
              </span>
              <span className="text-slate-400">{tokens.length} tokens</span>
            </div>

            <button
              onClick={() => setShowApiPanel((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] text-xs font-mono text-slate-200 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === 'ru' ? 'Подключить свой LLM API' : 'Connect Live LLM API'}</span>
            </button>
          </div>

          {/* Optional BYOK Drawer */}
          {showApiPanel && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#040508]/90 border border-amber-500/25">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Provider</label>
                <select
                  value={provider}
                  onChange={(e) => {
                    const p = e.target.value as LlmProvider;
                    setProvider(p);
                    if (p === 'openai') setModel('gpt-4o-mini');
                    if (p === 'gemini') setModel('gemini-2.0-flash');
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.1] text-xs text-white"
                >
                  <option value="local" className="bg-slate-900">Local Engine (No Key)</option>
                  <option value="openai" className="bg-slate-900">OpenAI API</option>
                  <option value="gemini" className="bg-slate-900">Google Gemini API</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Model</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.1] text-xs font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  API Key (session only)
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-... / AIza..."
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.1] text-xs font-mono text-white"
                />
              </div>
            </div>
          )}

          {/* Prompt + Hyperparameters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-3">
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full p-4 rounded-xl bg-[#040508]/90 border border-white/[0.1] focus:border-emerald-400/50 focus:outline-none text-sm text-white resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {tokens.slice(0, 12).map((tok, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-sky-200"
                    >
                      {tok.display}
                    </span>
                  ))}
                </div>
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-slate-950 font-semibold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {loading
                      ? lang === 'ru'
                        ? 'Генерация...'
                        : 'Generating...'
                      : lang === 'ru'
                      ? 'Сгенерировать'
                      : 'Generate'}
                  </span>
                </button>
              </div>
            </div>

            {/* Sampling Sliders */}
            <div className="lg:col-span-4 rounded-xl bg-[#040508]/85 border border-white/[0.08] p-4 space-y-3 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                <Settings2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Sampling Parameters</span>
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Temperature</span>
                  <span className="text-sky-300">{temperature.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.8"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Top-K</span>
                  <span className="text-indigo-300">{topK}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={topK}
                  onChange={(e) => setTopK(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-400 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Top-P</span>
                  <span className="text-emerald-300">{topP.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={topP}
                  onChange={(e) => setTopP(parseFloat(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Output + Candidate Logits */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
            <div className="lg:col-span-7 rounded-xl bg-[#040508]/90 border border-white/[0.08] p-4 min-h-[110px]">
              <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-300 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Model Output</span>
              </div>
              {errorMsg && (
                <div className="text-xs font-mono text-amber-300 mb-2">
                  Fallback to local engine ({errorMsg})
                </div>
              )}
              <p className="text-sm text-slate-100 leading-relaxed">
                {output || simSteps.map((s) => s.chosenToken).join('')}
              </p>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-[#040508]/90 border border-white/[0.08] p-4">
              <div className="text-xs font-mono text-slate-400 mb-2.5">
                First-Token Softmax Distribution
              </div>
              <div className="space-y-1.5">
                {sampled.slice(0, 4).map((c, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[11px] font-mono">
                    <span className={`w-24 truncate ${c.kept ? 'text-slate-200' : 'text-slate-600 line-through'}`}>
                      {c.token}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-white/[0.05] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${c.kept ? 'bg-emerald-400' : 'bg-slate-700'}`}
                        style={{ width: `${Math.max(4, c.prob * 100)}%` }}
                      />
                    </div>
                    <span className="w-11 text-right text-slate-400">
                      {(c.prob * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
