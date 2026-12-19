export function softmax(logits: number[], temperature = 1.0): number[] {
  const t = Math.max(0.05, temperature);
  const scaled = logits.map((l) => l / t);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  return exps.map((e) => e / (sum || 1));
}

export interface TokenCandidate {
  token: string;
  logit: number;
  prob?: number;
  kept?: boolean;
}

export function applyTopKTopP(
  candidates: TokenCandidate[],
  topK: number,
  topP: number,
  temperature: number
): Array<TokenCandidate & { prob: number; kept: boolean }> {
  const probs = softmax(
    candidates.map((c) => c.logit),
    temperature
  );

  const combined = candidates
    .map((c, idx) => ({
      ...c,
      prob: probs[idx],
      kept: true,
    }))
    .sort((a, b) => b.prob - a.prob);

  let cumulative = 0;
  return combined.map((item, idx) => {
    const withinK = idx < Math.max(1, topK);
    const withinP = idx === 0 || cumulative < topP;
    cumulative += item.prob;
    return {
      ...item,
      kept: withinK && withinP,
    };
  });
}

export function dotProduct(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export type ActivationType = 'gelu' | 'relu' | 'sigmoid' | 'tanh';

export function activate(x: number, fn: ActivationType): number {
  switch (fn) {
    case 'relu':
      return Math.max(0, x);
    case 'sigmoid':
      return 1 / (1 + Math.exp(-x));
    case 'tanh':
      return Math.tanh(x);
    case 'gelu':
    default: {
      // Fast GELU approximation used in GPT/Llama-style analysis
      const c = Math.sqrt(2 / Math.PI);
      return 0.5 * x * (1 + Math.tanh(c * (x + 0.044715 * x * x * x)));
    }
  }
}

export function activateDerivative(x: number, fn: ActivationType): number {
  const eps = 1e-4;
  return (activate(x + eps, fn) - activate(x - eps, fn)) / (2 * eps);
}
