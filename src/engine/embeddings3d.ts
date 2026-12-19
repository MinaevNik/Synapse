import { cosineSimilarity } from './math';

export type ClusterId = 'ai' | 'royalty' | 'science' | 'space' | 'code' | 'art';

export interface EmbeddingNode {
  id: string;
  ru: string;
  en: string;
  cluster: ClusterId;
  coords: [number, number, number];
  isCustom?: boolean;
}

export const CLUSTER_COLORS: Record<ClusterId, string> = {
  ai: '#38BDF8',      // Optical Cyan
  royalty: '#F59E0B', // Warm Amber
  science: '#34D399', // NVIDIA Emerald
  space: '#818CF8',   // Deep Indigo
  code: '#2DD4BF',    // Teal
  art: '#F472B6',     // Rose
};

export const EMBEDDING_DATASET: EmbeddingNode[] = [
  // AI & Models
  { id: 'ai', ru: 'Искусственный интеллект', en: 'Artificial Intelligence', cluster: 'ai', coords: [2.2, 2.4, 1.6] },
  { id: 'neural', ru: 'Нейросеть', en: 'Neural Network', cluster: 'ai', coords: [2.8, 1.9, 1.2] },
  { id: 'transformer', ru: 'Трансформер', en: 'Transformer', cluster: 'ai', coords: [3.2, 2.6, 2.1] },
  { id: 'attention', ru: 'Внимание (Attention)', en: 'Attention', cluster: 'ai', coords: [3.5, 2.2, 2.5] },
  { id: 'token', ru: 'Токен', en: 'Token', cluster: 'ai', coords: [2.5, 1.4, 2.4] },
  { id: 'embedding', ru: 'Эмбеддинг', en: 'Embedding', cluster: 'ai', coords: [2.9, 1.7, 2.8] },
  { id: 'rag', ru: 'RAG', en: 'RAG', cluster: 'ai', coords: [1.8, 2.8, 2.6] },
  { id: 'agent', ru: 'AI-Агент', en: 'AI Agent', cluster: 'ai', coords: [1.6, 3.1, 1.8] },
  { id: 'mcp', ru: 'MCP Протокол', en: 'MCP Protocol', cluster: 'ai', coords: [1.2, 2.5, 2.9] },

  // Royalty & People (for classic King - Man + Woman = Queen)
  { id: 'king', ru: 'Король', en: 'King', cluster: 'royalty', coords: [-2.8, 1.8, -1.6] },
  { id: 'queen', ru: 'Королева', en: 'Queen', cluster: 'royalty', coords: [-2.1, 2.6, -1.4] },
  { id: 'man', ru: 'Мужчина', en: 'Man', cluster: 'royalty', coords: [-3.1, 0.7, -2.0] },
  { id: 'woman', ru: 'Женщина', en: 'Woman', cluster: 'royalty', coords: [-2.4, 1.5, -1.8] },
  { id: 'prince', ru: 'Принц', en: 'Prince', cluster: 'royalty', coords: [-2.6, 1.3, -1.1] },
  { id: 'crown', ru: 'Корона', en: 'Crown', cluster: 'royalty', coords: [-2.3, 2.2, -2.2] },

  // Science
  { id: 'physics', ru: 'Физика', en: 'Physics', cluster: 'science', coords: [-0.8, -2.1, 2.2] },
  { id: 'quantum', ru: 'Квантовый мир', en: 'Quantum', cluster: 'science', coords: [-0.3, -2.6, 2.8] },
  { id: 'math', ru: 'Математика', en: 'Mathematics', cluster: 'science', coords: [0.3, -1.6, 2.4] },
  { id: 'biology', ru: 'Биология', en: 'Biology', cluster: 'science', coords: [-1.5, -1.8, 1.4] },
  { id: 'neuron_bio', ru: 'Синапс', en: 'Synapse', cluster: 'science', coords: [0.6, 0.5, 1.7] },
  { id: 'silicon', ru: 'Кремний', en: 'Silicon', cluster: 'science', coords: [1.4, -0.7, 1.1] },

  // Space & Geography
  { id: 'galaxy', ru: 'Галактика', en: 'Galaxy', cluster: 'space', coords: [-2.2, -2.4, -2.3] },
  { id: 'star', ru: 'Звезда', en: 'Star', cluster: 'space', coords: [-2.6, -2.0, -1.8] },
  { id: 'planet', ru: 'Планета', en: 'Planet', cluster: 'space', coords: [-1.9, -1.7, -2.6] },
  { id: 'orbit', ru: 'Орбита', en: 'Orbit', cluster: 'space', coords: [-1.5, -2.3, -2.1] },
  { id: 'paris', ru: 'Париж', en: 'Paris', cluster: 'space', coords: [-0.9, 1.4, -2.9] },
  { id: 'france', ru: 'Франция', en: 'France', cluster: 'space', coords: [-1.3, 0.9, -3.2] },
  { id: 'tokyo', ru: 'Токио', en: 'Tokyo', cluster: 'space', coords: [-0.2, 1.7, -2.5] },
  { id: 'japan', ru: 'Япония', en: 'Japan', cluster: 'space', coords: [-0.6, 1.2, -2.8] },

  // Code & Systems
  { id: 'gpu', ru: 'GPU Tensor Core', en: 'GPU Tensor Core', cluster: 'code', coords: [2.4, -1.5, -1.2] },
  { id: 'cuda', ru: 'CUDA', en: 'CUDA', cluster: 'code', coords: [2.8, -1.9, -1.6] },
  { id: 'matrix', ru: 'Матрица', en: 'Matrix', cluster: 'code', coords: [1.9, -1.2, -0.4] },
  { id: 'algorithm', ru: 'Алгоритм', en: 'Algorithm', cluster: 'code', coords: [1.5, -0.8, -1.8] },
  { id: 'database', ru: 'Векторная БД', en: 'Vector DB', cluster: 'code', coords: [2.1, -0.4, -2.1] },
  { id: 'api', ru: 'API', en: 'API', cluster: 'code', coords: [1.3, -1.4, -2.4] },

  // Art & Design
  { id: 'design', ru: 'Дизайн', en: 'Design', cluster: 'art', coords: [0.4, 2.7, -1.1] },
  { id: 'music', ru: 'Музыка', en: 'Music', cluster: 'art', coords: [-0.3, 2.9, -0.6] },
  { id: 'geometry', ru: 'Геометрия', en: 'Geometry', cluster: 'art', coords: [0.9, 1.8, -0.4] },
  { id: 'light', ru: 'Свет', en: 'Light', cluster: 'art', coords: [-0.1, 2.2, -1.5] },
  { id: 'poetry', ru: 'Поэзия', en: 'Poetry', cluster: 'art', coords: [-0.8, 2.6, -0.9] },
];

export interface ArithmeticPreset {
  id: string;
  label: { ru: string; en: string };
  aId: string;
  bId: string;
  cId: string;
}

export const ARITHMETIC_PRESETS: ArithmeticPreset[] = [
  {
    id: 'royalty',
    label: { ru: 'Король − Мужчина + Женщина', en: 'King − Man + Woman' },
    aId: 'king',
    bId: 'man',
    cId: 'woman',
  },
  {
    id: 'capitals',
    label: { ru: 'Париж − Франция + Япония', en: 'Paris − France + Japan' },
    aId: 'paris',
    bId: 'france',
    cId: 'japan',
  },
  {
    id: 'hardware',
    label: { ru: 'Нейросеть − Биология + Кремний', en: 'Neural Net − Biology + Silicon' },
    aId: 'neural',
    bId: 'biology',
    cId: 'silicon',
  },
];

export function findNearestNodes(
  targetCoords: [number, number, number],
  nodes: EmbeddingNode[],
  excludeIds: string[] = [],
  topK = 5
): Array<{ node: EmbeddingNode; similarity: number; distance: number }> {
  const excluded = new Set(excludeIds);
  return nodes
    .filter((n) => !excluded.has(n.id))
    .map((node) => {
      const sim = cosineSimilarity(targetCoords, node.coords);
      const dx = targetCoords[0] - node.coords[0];
      const dy = targetCoords[1] - node.coords[1];
      const dz = targetCoords[2] - node.coords[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      // Blend cosine similarity and spatial proximity for intuitive 3D ranking
      const blended = Math.max(0, Math.min(0.999, sim * 0.65 + (1 / (1 + dist * 0.35)) * 0.35));
      return { node, similarity: blended, distance: dist };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

export function projectCustomWordTo3D(word: string): EmbeddingNode {
  const clean = word.trim();
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.toLowerCase().charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const u = ((h >>> 0) % 1000) / 1000;
  const v = (((h >>> 10) >>> 0) % 1000) / 1000;
  const w = (((h >>> 20) >>> 0) % 1000) / 1000;

  const lower = clean.toLowerCase();
  let anchor: [number, number, number] = [0, 0, 0];
  let cluster: ClusterId = 'ai';

  if (/ии|нейр|ai|llm|gpt|токен|token|трансф|model|модел/.test(lower)) {
    anchor = [2.4, 2.0, 1.8];
    cluster = 'ai';
  } else if (/код|code|python|rust|gpu|сервер|api|data|баз/.test(lower)) {
    anchor = [2.0, -1.2, -1.4];
    cluster = 'code';
  } else if (/космос|звезд|луна|марс|space|star|planet/.test(lower)) {
    anchor = [-2.0, -2.0, -2.0];
    cluster = 'space';
  } else if (/наук|физик|квант|атом|science|math/.test(lower)) {
    anchor = [-0.5, -2.0, 2.0];
    cluster = 'science';
  } else if (/арт|дизайн|цвет|музык|art|design|music/.test(lower)) {
    anchor = [0.2, 2.4, -1.0];
    cluster = 'art';
  }

  const coords: [number, number, number] = [
    Number((anchor[0] + (u - 0.5) * 1.8).toFixed(2)),
    Number((anchor[1] + (v - 0.5) * 1.8).toFixed(2)),
    Number((anchor[2] + (w - 0.5) * 1.8).toFixed(2)),
  ];

  return {
    id: `custom-${h >>> 0}`,
    ru: clean,
    en: clean,
    cluster,
    coords,
    isCustom: true,
  };
}
