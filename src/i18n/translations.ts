export type Language = 'ru' | 'en';

export const translations = {
  nav: {
    brandSubtitle: { ru: 'AI ARCHITECTURE LAB', en: 'AI ARCHITECTURE LAB' },
    sections: [
      { id: 'hero', ru: 'Инференс', en: 'Inference' },
      { id: 'neural-networks', ru: 'Нейросети', en: 'Neural Nets' },
      { id: 'embeddings', ru: 'Токены и 3D', en: 'Tokens & 3D' },
      { id: 'transformers', ru: 'Трансформеры', en: 'Transformers' },
      { id: 'attention', ru: 'Attention', en: 'Attention' },
      { id: 'rag', ru: 'RAG', en: 'RAG' },
      { id: 'agents', ru: 'AI-Агенты', en: 'AI Agents' },
      { id: 'mcp', ru: 'MCP', en: 'MCP' },
      { id: 'playground', ru: 'Playground', en: 'Playground' },
    ],
    openPlayground: { ru: 'Открыть Playground', en: 'Open Playground' },
  },
  hero: {
    badge: {
      ru: 'ИНТЕРАКТИВНАЯ ВИТРИНА АРХИТЕКТУРЫ ИИ',
      en: 'INTERACTIVE AI ARCHITECTURE SHOWCASE',
    },
    title: {
      ru: 'Как мыслит современный искусственный интеллект',
      en: 'How Modern Artificial Intelligence Thinks',
    },
    subtitle: {
      ru: 'От сырого текста и BPE-токенов до матриц внимания, 3D-пространства смыслов и автономных агентов — исследуйте каждый слой в реальном времени.',
      en: 'From raw text and BPE tokens to attention matrices, 3D semantic space, and autonomous agents — inspect every layer in real time.',
    },
    promptLabel: { ru: 'ВХОДНОЙ ЗАПРОС (PROMPT)', en: 'INPUT PROMPT' },
    defaultPrompt: {
      ru: 'Как работает искусственный интеллект?',
      en: 'How does artificial intelligence work?',
    },
    presets: [
      {
        ru: 'Как работает искусственный интеллект?',
        en: 'How does artificial intelligence work?',
      },
      {
        ru: 'Объясни механизм Self-Attention',
        en: 'Explain the Self-Attention mechanism',
      },
      {
        ru: 'Зачем нужен RAG и векторный поиск?',
        en: 'Why do we need RAG and vector search?',
      },
      {
        ru: 'Как AI-агенты используют MCP?',
        en: 'How do AI agents use MCP?',
      },
    ],
    runBtn: { ru: 'Запустить инференс', en: 'Run Inference' },
    pauseBtn: { ru: 'Пауза', en: 'Pause' },
    stepBtn: { ru: 'Шаг +1', en: 'Step +1' },
    resetBtn: { ru: 'Сброс', en: 'Reset' },
    stages: [
      {
        id: 1,
        title: { ru: '1. Токенизация', en: '1. Tokenization' },
        short: { ru: 'BPE-разбиение', en: 'BPE Split' },
        desc: {
          ru: 'Текст разрезается на субсловные токены и переводится в числовые ID словаря.',
          en: 'Text is segmented into subword tokens and mapped to vocabulary IDs.',
        },
      },
      {
        id: 2,
        title: { ru: '2. Векторы (Embeddings)', en: '2. Vector Embeddings' },
        short: { ru: 'Тензор [N × d]', en: 'Tensor [N × d]' },
        desc: {
          ru: 'Каждый токен превращается в плотный вектор координат в многомерном пространстве смыслов.',
          en: 'Each token becomes a dense coordinate vector in high-dimensional semantic space.',
        },
      },
      {
        id: 3,
        title: { ru: '3. Связи Attention', en: '3. Attention Links' },
        short: { ru: 'Матрица весов', en: 'Weight Matrix' },
        desc: {
          ru: 'Токены обмениваются контекстом: каждое слово вычисляет силу связи с предыдущими словами.',
          en: 'Tokens exchange context: each word computes relevance weights with preceding words.',
        },
      },
      {
        id: 4,
        title: { ru: '4. Слои нейросети', en: '4. Neural Layers' },
        short: { ru: '12× Трансформер', en: '12× Transformer' },
        desc: {
          ru: 'Сигнал проходит через стек блоков RMSNorm → Attention → SwiGLU MLP, извлекая абстрактные признаки.',
          en: 'Signal flows through stacked RMSNorm → Attention → SwiGLU MLP blocks, extracting deep features.',
        },
      },
      {
        id: 5,
        title: { ru: '5. Вероятности (Logits)', en: '5. Next-Token Probs' },
        short: { ru: 'Softmax + Temp', en: 'Softmax + Temp' },
        desc: {
          ru: 'Линейный слой проецирует вектор в словарь из 128k токенов, а Softmax формирует вероятности.',
          en: 'The LM head projects activations onto a 128k vocabulary and Softmax yields probabilities.',
        },
      },
      {
        id: 6,
        title: { ru: '6. Генерация ответа', en: '6. Response Generation' },
        short: { ru: 'Авторегрессия', en: 'Autoregressive' },
        desc: {
          ru: 'Выбранный токен дописывается в контекст, и цикл повторяется до токена остановки.',
          en: 'The sampled token is appended to the context and the loop repeats until EOS.',
        },
      },
    ],
  },
  sections: {
    nn: {
      eyebrow: { ru: '01 / ФУНДАМЕНТ', en: '01 / FOUNDATION' },
      title: { ru: 'Neural Networks', en: 'Neural Networks' },
      subtitle: {
        ru: 'Прямой проход сигнала, нелинейные функции активации и обратное распространение ошибки в интерактивной сети 3→4→4→2.',
        en: 'Forward signal propagation, non-linear activations, and backpropagation in an interactive 3→4→4→2 network.',
      },
      inputs: { ru: 'Входные сигналы', en: 'Input Signals' },
      activation: { ru: 'Функция активации', en: 'Activation Function' },
      forwardPass: { ru: 'Прямой проход', en: 'Forward Pass' },
      trainStep: { ru: 'Шаг обучения (Backprop)', en: 'Train Step (Backprop)' },
      lossLabel: { ru: 'Ошибка (MSE Loss)', en: 'MSE Loss' },
      selectedNode: { ru: 'Инспектор нейрона', en: 'Neuron Inspector' },
    },
    embeddings: {
      eyebrow: { ru: '02 / СЕМАНТИКА И 3D', en: '02 / SEMANTICS & 3D' },
      title: { ru: 'Tokens & Embeddings', en: 'Tokens & Embeddings' },
      subtitle: {
        ru: 'Как слова превращаются в геометрию. Исследуйте 3D-пространство эмбеддингов, косинусное сходство и векторную арифметику в реальном времени.',
        en: 'How words become geometry. Explore the 3D embedding space, cosine similarity, and vector arithmetic in real time.',
      },
      searchPlaceholder: { ru: 'Поиск концепта или добавьте своё слово...', en: 'Search concept or add your own word...' },
      addWordBtn: { ru: 'Спроецировать в 3D', en: 'Project to 3D' },
      arithmeticTitle: { ru: 'Векторная арифметика (A − B + C)', en: 'Vector Arithmetic (A − B + C)' },
      nearestTitle: { ru: 'Ближайшие соседи (Cosine Similarity)', en: 'Nearest Neighbors (Cosine Similarity)' },
      clusters: {
        ai: { ru: 'ИИ и Модели', en: 'AI & Models' },
        royalty: { ru: 'Статус и Люди', en: 'Royalty & People' },
        science: { ru: 'Наука', en: 'Science' },
        space: { ru: 'Космос', en: 'Space' },
        code: { ru: 'Код и Системы', en: 'Code & Systems' },
        art: { ru: 'Искусство', en: 'Art & Design' },
      },
    },
    transformers: {
      eyebrow: { ru: '03 / АРХИТЕКТУРА', en: '03 / ARCHITECTURE' },
      title: { ru: 'Transformers', en: 'Transformers' },
      subtitle: {
        ru: 'Анатомия современного Decoder-Only трансформера: от позиционного кодирования RoPE до SwiGLU и проекции на словарь.',
        en: 'Anatomy of a modern Decoder-Only Transformer: from RoPE positional encoding to SwiGLU and vocabulary projection.',
      },
    },
    attention: {
      eyebrow: { ru: '04 / КОНТЕКСТ', en: '04 / CONTEXT' },
      title: { ru: 'Self-Attention', en: 'Self-Attention' },
      subtitle: {
        ru: 'Механизм, позволяющий модели понимать смысл через связи: Query, Key, Value, Multi-Head Attention и Causal Masking.',
        en: 'The mechanism that lets models grasp meaning through relationships: Query, Key, Value, Multi-Head Attention & Causal Masking.',
      },
    },
    rag: {
      eyebrow: { ru: '05 / ПАМЯТЬ И ФАКТЫ', en: '05 / GROUNDED MEMORY' },
      title: { ru: 'RAG (Retrieval-Augmented Generation)', en: 'RAG (Retrieval-Augmented Generation)' },
      subtitle: {
        ru: 'Векторный поиск по базе знаний в реальном времени: находим релевантные чанки и генерируем точный ответ с цитированием.',
        en: 'Real-time vector search over a knowledge base: retrieve relevant chunks and generate grounded answers with citations.',
      },
    },
    agents: {
      eyebrow: { ru: '06 / АВТОНОМНОСТЬ', en: '06 / AUTONOMY' },
      title: { ru: 'AI Agents', en: 'AI Agents' },
      subtitle: {
        ru: 'Цикл рассуждений ReAct: как модель планирует шаги, вызывает внешние инструменты, анализирует наблюдения и исправляет ошибки.',
        en: 'The ReAct reasoning loop: how a model plans steps, invokes external tools, inspects observations, and self-corrects.',
      },
    },
    mcp: {
      eyebrow: { ru: '07 / ПРОТОКОЛ', en: '07 / PROTOCOL' },
      title: { ru: 'MCP (Model Context Protocol)', en: 'MCP (Model Context Protocol)' },
      subtitle: {
        ru: 'Единый стандарт подключения LLM к файлам, базам данных и API через двунаправленный JSON-RPC 2.0.',
        en: 'The universal standard connecting LLMs to files, databases, and APIs over bidirectional JSON-RPC 2.0.',
      },
    },
    playground: {
      eyebrow: { ru: '08 / ПЕСОЧНИЦА', en: '08 / SANDBOX' },
      title: { ru: 'Interactive Playground', en: 'Interactive Playground' },
      subtitle: {
        ru: 'Протестируйте собственный запрос на локальном движке инференса или подключите свой ключ OpenAI / Gemini API для живого стриминга.',
        en: 'Test your own prompt on the local inference engine or connect your OpenAI / Gemini API key for live streaming.',
      },
    },
  },
  footer: {
    tagline: {
      ru: 'SYNAPSE — интерактивная инженерная витрина архитектуры современного ИИ.',
      en: 'SYNAPSE — an interactive engineering showcase of modern AI architecture.',
    },
    stack: {
      ru: 'Создано на React 19 · TypeScript · Three.js WebGL · Framer Motion · Tailwind CSS',
      en: 'Built with React 19 · TypeScript · Three.js WebGL · Framer Motion · Tailwind CSS',
    },
  },
};
