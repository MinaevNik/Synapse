import { dotProduct, softmax } from './math';
import type { TokenItem } from './tokenizer';

export type AttentionHeadId = 'semantic' | 'positional' | 'coreference' | 'syntax';

export interface AttentionHeadMeta {
  id: AttentionHeadId;
  name: { ru: string; en: string };
  desc: { ru: string; en: string };
}

export const ATTENTION_HEADS: AttentionHeadMeta[] = [
  {
    id: 'semantic',
    name: { ru: 'Head 1 · Семантика', en: 'Head 1 · Semantic' },
    desc: {
      ru: 'Связывает близкие по смыслу понятия и ключевые сущности.',
      en: 'Connects semantically related concepts and key entities.',
    },
  },
  {
    id: 'positional',
    name: { ru: 'Head 2 · Позиция (RoPE)', en: 'Head 2 · Positional' },
    desc: {
      ru: 'Фокусируется на соседних токенах и локальном контексте.',
      en: 'Attends strongly to neighboring tokens and local context.',
    },
  },
  {
    id: 'coreference',
    name: { ru: 'Head 3 · Кореференция', en: 'Head 3 · Coreference' },
    desc: {
      ru: 'Разрешает местоимения и ссылки на предыдущие объекты.',
      en: 'Resolves pronouns and references to earlier subjects.',
    },
  },
  {
    id: 'syntax',
    name: { ru: 'Head 4 · Синтаксис', en: 'Head 4 · Syntax' },
    desc: {
      ru: 'Отслеживает глаголы, предлоги и структуру предложения.',
      en: 'Tracks verbs, prepositions, and clause structure.',
    },
  },
];

const COREF_WORDS = new Set([
  'он', 'она', 'оно', 'они', 'его', 'её', 'их', 'это', 'этот', 'эта', 'который',
  'it', 'its', 'they', 'their', 'he', 'she', 'which', 'that', 'this',
]);

const FUNCTION_WORDS = new Set([
  'как', 'что', 'где', 'и', 'в', 'на', 'с', 'по', 'для', 'от', 'к', 'не',
  'how', 'what', 'and', 'in', 'on', 'with', 'for', 'to', 'of', 'the', 'a', 'is', 'are',
]);

export function computeAttentionMatrix(
  tokens: TokenItem[],
  head: AttentionHeadId,
  causalMask: boolean
): {
  weights: number[][];
  rawScores: number[][];
} {
  const n = tokens.length;
  const dk = 16;
  const scale = Math.sqrt(dk);
  const rawScores: number[][] = [];
  const weights: number[][] = [];

  for (let i = 0; i < n; i++) {
    const rowScores: number[] = [];
    const qi = tokens[i].vectorPreview;
    const ti = tokens[i].text.trim().toLowerCase();

    for (let j = 0; j < n; j++) {
      if (causalMask && j > i) {
        rowScores.push(-1e9);
        continue;
      }

      const kj = tokens[j].vectorPreview;
      const tj = tokens[j].text.trim().toLowerCase();
      let score = (dotProduct(qi, kj) * 4.2) / scale;

      if (head === 'semantic') {
        if (i === j) score += 0.6;
        if (!FUNCTION_WORDS.has(ti) && !FUNCTION_WORDS.has(tj)) score += 0.85;
        if (ti.slice(0, 3) === tj.slice(0, 3) && ti.length > 3) score += 1.4;
      } else if (head === 'positional') {
        const dist = Math.abs(i - j);
        score += Math.max(0, 2.4 - dist * 0.65);
      } else if (head === 'coreference') {
        if (COREF_WORDS.has(ti) && j < i && !FUNCTION_WORDS.has(tj) && tj.length > 3) {
          score += 2.6;
        }
        if (i === j) score += 0.4;
      } else if (head === 'syntax') {
        if (FUNCTION_WORDS.has(ti) || FUNCTION_WORDS.has(tj)) score += 1.1;
        if (Math.abs(i - j) === 1) score += 1.2;
      }

      rowScores.push(Number(score.toFixed(3)));
    }

    rawScores.push(rowScores);
    weights.push(softmax(rowScores, 1.0));
  }

  return { weights, rawScores };
}
