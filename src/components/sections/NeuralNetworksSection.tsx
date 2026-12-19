import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Play, RotateCcw, Zap } from 'lucide-react';
import { translations, useLanguage } from '../../i18n/LanguageContext';
import { SectionHeader } from '../SectionHeader';
import { activate, type ActivationType } from '../../engine/math';

const INITIAL_W1 = [
  [0.85, -0.42, 0.61, 0.32],
  [-0.38, 0.91, 0.24, -0.65],
  [0.52, 0.44, -0.78, 0.88],
];
const INITIAL_W2 = [
  [0.72, -0.55, 0.41, 0.66],
  [-0.45, 0.83, -0.32, 0.59],
  [0.64, 0.29, 0.88, -0.41],
  [-0.27, 0.62, -0.54, 0.77],
];
const INITIAL_W3 = [
  [0.81, -0.62],
  [-0.48, 0.74],
  [0.69, 0.35],
  [-0.33, 0.86],
];

export const NeuralNetworksSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [inputs, setInputs] = useState<[number, number, number]>([0.8, -0.35, 0.65]);
  const [activationFn, setActivationFn] = useState<ActivationType>('gelu');
  const [w1, setW1] = useState(INITIAL_W1);
  const [w2, setW2] = useState(INITIAL_W2);
  const [w3, setW3] = useState(INITIAL_W3);
  const [epoch, setEpoch] = useState(0);
  const [pulseMode, setPulseMode] = useState<'idle' | 'forward' | 'backprop'>('forward');
  const [selectedNode, setSelectedNode] = useState<{ layer: number; index: number }>({
    layer: 1,
    index: 0,
  });

  const target: [number, number] = [0.92, 0.14];

  // Forward pass computation
  const network = useMemo(() => {
    const h1 = [0, 1, 2, 3].map((j) => {
      const z = inputs[0] * w1[0][j] + inputs[1] * w1[1][j] + inputs[2] * w1[2][j];
      return activate(z, activationFn);
    });
    const h2 = [0, 1, 2, 3].map((j) => {
      const z = h1.reduce((sum, val, i) => sum + val * w2[i][j], 0);
      return activate(z, activationFn);
    });
    const out = [0, 1].map((j) => {
      const z = h2.reduce((sum, val, i) => sum + val * w3[i][j], 0);
      return activate(z, 'sigmoid');
    });

    const loss =
      0.5 * (Math.pow(target[0] - out[0], 2) + Math.pow(target[1] - out[1], 2));

    return { layers: [inputs, h1, h2, out], loss };
  }, [inputs, w1, w2, w3, activationFn]);

  const handleTrainStep = () => {
    setPulseMode('backprop');
    const lr = 0.18;
    const [, h1, h2, out] = network.layers;
    const errOut = [out[0] - target[0], out[1] - target[1]];

    const nextW3 = w3.map((row, i) =>
      row.map((val, j) => Number((val - lr * errOut[j] * h2[i]).toFixed(3)))
    );
    const nextW2 = w2.map((row, i) =>
      row.map((val, j) => {
        const grad = errOut[0] * w3[j][0] + errOut[1] * w3[j][1];
        return Number((val - lr * 0.6 * grad * h1[i]).toFixed(3));
      })
    );
    setW3(nextW3);
    setW2(nextW2);
    setEpoch((e) => e + 1);
    window.setTimeout(() => setPulseMode('forward'), 500);
  };

  const handleReset = () => {
    setW1(INITIAL_W1);
    setW2(INITIAL_W2);
    setW3(INITIAL_W3);
    setEpoch(0);
    setPulseMode('forward');
  };

  // Coordinates for 3 -> 4 -> 4 -> 2 SVG layout
  const layerX = [70, 230, 390, 540];
  const nodePositions = [3, 4, 4, 2].map((count, lIdx) =>
    Array.from({ length: count }).map((_, nIdx) => {
      const spacing = 220 / (count + 1);
      return { x: layerX[lIdx], y: 30 + spacing * (nIdx + 1) };
    })
  );

  const curvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let x = -3; x <= 3; x += 0.25) {
      const y = activate(x, activationFn);
      const px = ((x + 3) / 6) * 160 + 10;
      const py = 75 - Math.max(-1.2, Math.min(2.2, y)) * 22;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activationFn]);

  const selectedValue =
    network.layers[selectedNode.layer]?.[selectedNode.index] ?? 0;

  return (
    <section id="neural-networks" className="py-16 md:py-24 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow={t(translations.sections.nn.eyebrow)}
          title={t(translations.sections.nn.title)}
          subtitle={t(translations.sections.nn.subtitle)}
          accent="emerald"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="obsidian-panel rounded-2xl p-5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-4">
                {t(translations.sections.nn.inputs)}
              </h3>
              <div className="space-y-3.5">
                {inputs.map((val, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-sky-300">x{idx + 1}</span>
                      <span className="text-slate-200">{val.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.05"
                      value={val}
                      onChange={(e) => {
                        const next = [...inputs] as [number, number, number];
                        next[idx] = parseFloat(e.target.value);
                        setInputs(next);
                        setPulseMode('forward');
                      }}
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="obsidian-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {t(translations.sections.nn.activation)}
                </h3>
                <span className="text-[11px] font-mono text-emerald-400 uppercase">
                  {activationFn}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 mb-4">
                {(['gelu', 'relu', 'sigmoid', 'tanh'] as ActivationType[]).map((fn) => (
                  <button
                    key={fn}
                    onClick={() => setActivationFn(fn)}
                    className={`py-1.5 rounded-lg text-xs font-mono uppercase border transition-colors cursor-pointer ${
                      activationFn === fn
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white'
                    }`}
                  >
                    {fn}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#040508]/80 border border-white/[0.07] p-2">
                <svg viewBox="0 0 180 100" className="w-full h-24">
                  <line x1="10" y1="75" x2="170" y2="75" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                  <line x1="90" y1="10" x2="90" y2="95" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                  <polyline
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="2.2"
                    points={curvePoints}
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Interactive Network SVG */}
          <div className="lg:col-span-8 obsidian-panel rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-mono text-emerald-300">
                  <Activity className="w-3.5 h-3.5" />
                  Epoch: {epoch}
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {t(translations.sections.nn.lossLabel)}:{' '}
                  <strong className="text-amber-300">{network.loss.toFixed(4)}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPulseMode('forward')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-xs font-medium text-sky-200 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  {t(translations.sections.nn.forwardPass)}
                </button>
                <button
                  onClick={handleTrainStep}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-medium text-emerald-200 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  {t(translations.sections.nn.trainStep)}
                </button>
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 cursor-pointer"
                  title="Reset weights"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* SVG Graph */}
            <div className="my-4">
              <svg viewBox="0 0 610 270" className="w-full h-64 sm:h-72 select-none">
                {/* Connections Layer 0->1, 1->2, 2->3 */}
                {[w1, w2, w3].map((weights, lIdx) =>
                  weights.map((row, i) =>
                    row.map((weight, j) => {
                      const from = nodePositions[lIdx][i];
                      const to = nodePositions[lIdx + 1][j];
                      const positive = weight >= 0;
                      const isBack = pulseMode === 'backprop';
                      return (
                        <line
                          key={`${lIdx}-${i}-${j}`}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          stroke={isBack ? '#F59E0B' : positive ? '#38BDF8' : '#818CF8'}
                          strokeWidth={Math.max(0.8, Math.abs(weight) * 3)}
                          strokeOpacity={0.22 + Math.min(0.65, Math.abs(weight) * 0.55)}
                        />
                      );
                    })
                  )
                )}

                {/* Nodes */}
                {nodePositions.map((layer, lIdx) =>
                  layer.map((pos, nIdx) => {
                    const val = network.layers[lIdx][nIdx];
                    const isSelected =
                      selectedNode.layer === lIdx && selectedNode.index === nIdx;
                    return (
                      <g
                        key={`${lIdx}-${nIdx}`}
                        onClick={() => setSelectedNode({ layer: lIdx, index: nIdx })}
                        className="cursor-pointer"
                      >
                        <motion.circle
                          cx={pos.x}
                          cy={pos.y}
                          r={isSelected ? 19 : 16}
                          animate={{
                            fillOpacity: 0.25 + Math.min(0.65, Math.abs(val) * 0.6),
                          }}
                          fill={val >= 0 ? '#34D399' : '#818CF8'}
                          stroke={isSelected ? '#FFFFFF' : '#38BDF8'}
                          strokeWidth={isSelected ? 2.2 : 1.2}
                        />
                        <text
                          x={pos.x}
                          y={pos.y + 3.5}
                          textAnchor="middle"
                          className="fill-white text-[10px] font-mono font-medium pointer-events-none"
                        >
                          {val.toFixed(2)}
                        </text>
                      </g>
                    );
                  })
                )}

                {/* Layer labels */}
                {[
                  lang === 'ru' ? 'Вход (3)' : 'Input (3)',
                  lang === 'ru' ? 'Скрытый 1 (4)' : 'Hidden 1 (4)',
                  lang === 'ru' ? 'Скрытый 2 (4)' : 'Hidden 2 (4)',
                  lang === 'ru' ? 'Выход (2)' : 'Output (2)',
                ].map((label, idx) => (
                  <text
                    key={idx}
                    x={layerX[idx]}
                    y={260}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px] font-mono"
                  >
                    {label}
                  </text>
                ))}
              </svg>
            </div>

            {/* Selected Neuron Inspector */}
            <div className="rounded-xl bg-[#040508]/80 border border-white/[0.07] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div>
                <span className="text-slate-400">{t(translations.sections.nn.selectedNode)}: </span>
                <span className="text-sky-300">
                  Layer {selectedNode.layer} · Neuron #{selectedNode.index + 1}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-slate-300">
                  Activation: <strong className="text-emerald-300">{selectedValue.toFixed(4)}</strong>
                </span>
                <span className="text-slate-400">
                  Target: [{target[0]}, {target[1]}]
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
