import type { Language } from '../i18n/translations';
import type { TokenCandidate } from './math';

export interface GenerationStep {
  chosenToken: string;
  candidates: TokenCandidate[];
}

interface KnowledgeTemplate {
  keywords: RegExp;
  ru: string[];
  en: string[];
}

const TEMPLATES: KnowledgeTemplate[] = [
  {
    keywords: /attention|вниман|self-attention|матриц/i,
    ru: [
      'Механизм', ' Self-Attention', ' вычисляет', ' три', ' проекции', ' для', ' каждого', ' токена:',
      ' Query,', ' Key', ' и', ' Value.', ' Скалярное', ' произведение', ' Q·Kᵀ', ' определяет,',
      ' насколько', ' сильно', ' текущее', ' слово', ' связано', ' с', ' остальным', ' контекстом.',
    ],
    en: [
      'Self-Attention', ' projects', ' each', ' token', ' into', ' Query,', ' Key,', ' and', ' Value',
      ' vectors.', ' The', ' scaled', ' dot', ' product', ' Q·Kᵀ/√d', ' measures', ' how',
      ' strongly', ' every', ' token', ' attends', ' to', ' prior', ' context.',
    ],
  },
  {
    keywords: /rag|поиск|база|vector|вектор|retrieval/i,
    ru: [
      'RAG', ' объединяет', ' векторный', ' поиск', ' с', ' генерацией.',
      ' Запрос', ' кодируется', ' в', ' эмбеддинг,', ' из', ' базы', ' извлекаются',
      ' релевантные', ' фрагменты', ' знаний,', ' которые', ' подаются', ' в', ' контекст', ' модели.',
    ],
    en: [
      'RAG', ' combines', ' semantic', ' vector', ' retrieval', ' with', ' LLM', ' generation.',
      ' Your', ' query', ' is', ' embedded,', ' top-K', ' knowledge', ' chunks', ' are',
      ' fetched,', ' and', ' grounded', ' into', ' the', ' final', ' context', ' window.',
    ],
  },
  {
    keywords: /mcp|агент|agent|протокол|инструмент|tool/i,
    ru: [
      'AI-агенты', ' используют', ' цикл', ' рассуждений', ' ReAct,', ' а', ' протокол',
      ' MCP', ' (Model', ' Context', ' Protocol)', ' стандартизирует', ' вызов',
      ' внешних', ' инструментов,', ' баз', ' данных', ' и', ' API', ' через', ' JSON-RPC.',
    ],
    en: [
      'AI', ' agents', ' execute', ' iterative', ' ReAct', ' loops,', ' while', ' MCP',
      ' (Model', ' Context', ' Protocol)', ' standardizes', ' tool', ' discovery',
      ' and', ' secure', ' JSON-RPC', ' execution', ' across', ' files,', ' DBs,', ' and', ' APIs.',
    ],
  },
  {
    keywords: /искусствен|интеллект|artificial|intelligence|нейросет|ai|как работ/i,
    ru: [
      'Современный', ' ИИ', ' работает', ' как', ' авторегрессионная', ' нейросеть:',
      ' текст', ' разбивается', ' на', ' токены,', ' превращается', ' в', ' векторы,',
      ' проходит', ' через', ' слои', ' Attention', ' и', ' предсказывает', ' следующий', ' токен.',
    ],
    en: [
      'Modern', ' AI', ' operates', ' as', ' an', ' autoregressive', ' neural', ' network:',
      ' input', ' text', ' is', ' tokenized,', ' mapped', ' to', ' vectors,', ' processed',
      ' via', ' Attention', ' layers,', ' and', ' decoded', ' token', ' by', ' token.',
    ],
  },
];

const ALT_POOL_RU = [' модель', ' система', ' контекст', ' вектор', ' сигнал', ' слой', ' вероятность', ' архитектура', ' алгоритм', ' синтез'];
const ALT_POOL_EN = [' model', ' system', ' context', ' vector', ' signal', ' layer', ' probability', ' architecture', ' algorithm', ' synthesis'];

export function buildSimulatedGeneration(prompt: string, lang: Language): GenerationStep[] {
  const matched = TEMPLATES.find((tpl) => tpl.keywords.test(prompt));
  let tokens: string[];

  if (matched) {
    tokens = matched[lang];
  } else {
    const snippet = prompt.trim().slice(0, 36) || (lang === 'ru' ? 'ваш запрос' : 'your prompt');
    tokens =
      lang === 'ru'
        ? [
            'Анализирую', ' запрос', ` «${snippet}»`, ':', ' модель', ' преобразует',
            ' входные', ' токены', ' в', ' скрытые', ' состояния', ' и',
            ' вычисляет', ' наиболее', ' вероятное', ' продолжение', ' ответа.',
          ]
        : [
            'Analyzing', ' prompt', ` "${snippet}"`, ':', ' the', ' transformer',
            ' maps', ' input', ' tokens', ' into', ' latent', ' states',
            ' and', ' samples', ' the', ' highest-probability', ' continuation.',
          ];
  }

  const altPool = lang === 'ru' ? ALT_POOL_RU : ALT_POOL_EN;

  return tokens.map((tok, idx) => {
    const baseLogit = 6.2 + ((idx * 17) % 13) * 0.12;
    const candidates: TokenCandidate[] = [{ token: tok, logit: Number(baseLogit.toFixed(2)) }];

    for (let k = 1; k <= 5; k++) {
      const alt = altPool[(idx + k * 3) % altPool.length];
      if (alt.trim() === tok.trim()) {
        candidates.push({ token: `${alt}_`, logit: Number((baseLogit - k * 0.85).toFixed(2)) });
      } else {
        candidates.push({ token: alt, logit: Number((baseLogit - k * 0.72 - (k % 2) * 0.35).toFixed(2)) });
      }
    }

    return {
      chosenToken: tok,
      candidates,
    };
  });
}
