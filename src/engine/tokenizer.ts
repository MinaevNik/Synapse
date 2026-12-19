export interface TokenItem {
  index: number;
  id: number;
  text: string;
  display: string;
  bytes: number[];
  colorIndex: number;
  vectorPreview: number[]; // 16-dim normalized embedding preview
}

// Deterministic hash for consistent Token IDs and vectors
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Common subword suffixes/prefixes for realistic BPE-like splitting
const RU_SUFFIXES = ['ость', 'ение', 'ание', 'ться', 'ного', 'ских', 'ями', 'иям', 'ный', 'ая', 'ое', 'ые', 'ой', 'ии', 'ет', 'ит', 'ут', 'ют'];
const EN_SUFFIXES = ['tion', 'ment', 'ing', 'ness', 'able', 'ance', 'ence', 'ally', 'ize', 'ous', 'ed', 'er', 'es', 'ly', 's'];

function splitWordBPE(word: string): string[] {
  if (word.length <= 4) return [word];

  const lower = word.toLowerCase();
  const isCyrillic = /[а-яё]/i.test(word);
  const suffixes = isCyrillic ? RU_SUFFIXES : EN_SUFFIXES;

  for (const suf of suffixes) {
    if (lower.endsWith(suf) && word.length - suf.length >= 3) {
      const stem = word.slice(0, word.length - suf.length);
      const tail = word.slice(word.length - suf.length);
      if (stem.length > 7) {
        const mid = Math.ceil(stem.length * 0.55);
        return [stem.slice(0, mid), stem.slice(mid), tail];
      }
      return [stem, tail];
    }
  }

  if (word.length > 8) {
    const mid = Math.ceil(word.length * 0.55);
    return [word.slice(0, mid), word.slice(mid)];
  }
  return [word];
}

function makeVectorPreview(seedText: string, pos: number): number[] {
  const h = hashString(seedText.toLowerCase());
  const vec: number[] = [];
  let normSq = 0;
  for (let i = 0; i < 16; i++) {
    const angle = ((h >> (i % 16)) & 0xff) * 0.097 + i * 1.37 + pos * 0.04;
    const val = Math.sin(angle) * 0.8 + Math.cos(angle * 0.5) * 0.4;
    vec.push(val);
    normSq += val * val;
  }
  const norm = Math.sqrt(normSq) || 1;
  return vec.map((v) => Number((v / norm).toFixed(3)));
}

export function tokenizeText(input: string): TokenItem[] {
  if (!input) return [];

  // Split into words (with optional leading space), numbers, or punctuation
  const rawChunks = input.match(/\s?[A-Za-zА-Яа-яЁё0-9_]+|\s?[^\sA-Za-zА-Яа-яЁё0-9_]/g) || [];
  const pieces: string[] = [];

  for (const chunk of rawChunks) {
    const hasLeadingSpace = chunk.startsWith(' ');
    const core = hasLeadingSpace ? chunk.slice(1) : chunk;
    if (/^[A-Za-zА-Яа-яЁё]+$/.test(core) && core.length > 4) {
      const subwords = splitWordBPE(core);
      subwords.forEach((sw, idx) => {
        pieces.push(idx === 0 && hasLeadingSpace ? ` ${sw}` : sw);
      });
    } else {
      pieces.push(chunk);
    }
  }

  const encoder = new TextEncoder();
  return pieces.map((piece, idx) => {
    const h = hashString(piece);
    const id = 1000 + (h % 126900);
    const bytes = Array.from(encoder.encode(piece));
    const display = piece.replace(/^ /, 'Ġ');
    return {
      index: idx,
      id,
      text: piece,
      display,
      bytes,
      colorIndex: idx % 6,
      vectorPreview: makeVectorPreview(piece.trim(), idx),
    };
  });
}
