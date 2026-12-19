# SYNAPSE — Interactive AI Architecture Lab

<p align="center">
  <strong>An interactive engineering showcase visualizing how modern Artificial Intelligence works — from BPE tokenization and 3D semantic embeddings to Self-Attention, RAG, ReAct Agents, and MCP.</strong>
</p>

<p align="center">
  <code>React 19</code> · <code>TypeScript</code> · <code>Three.js WebGL</code> · <code>Framer Motion</code> · <code>Tailwind CSS v4</code> · <code>Bilingual (RU / EN)</code>
</p>

---

## Overview

**SYNAPSE** is a portfolio-grade interactive AI laboratory inspired by the precision of **Apple**, the hardware telemetry of **NVIDIA**, and modern frontier research labs. Instead of static diagrams, every module runs real client-side math and interactive simulations at 60 FPS, with an optional **BYOK (Bring Your Own Key)** integration for live OpenAI and Google Gemini APIs.

### Live 6-Stage Real-Time Inference Pipeline
Type any prompt (or pick a preset like *"Как работает искусственный интеллект?"* / *"How does artificial intelligence work?"*) and watch the inference pipeline step by step:
1. **Tokenization** — real-time BPE-style subword segmentation with token IDs and byte representation.
2. **Vector Embeddings** — 16-dimensional activation heatmaps for each token.
3. **Attention Links** — interactive SVG arc diagram showing token-to-token attention weights on hover.
4. **Neural Network Layers** — 12-layer Transformer stack (`RMSNorm → MHA → SwiGLU`).
5. **Next-Token Probabilities** — live Softmax distribution with interactive `Temperature` and `Top-P` sliders.
6. **Autoregressive Generation** — token-by-token streaming output with throughput telemetry.

---

## 8 Interactive Modules

| # | Module | Interactive Capabilities |
|---|--------|--------------------------|
| 01 | **Neural Networks** | Interactive `3 → 4 → 4 → 2` network, input sliders, `GELU` / `ReLU` / `Sigmoid` / `Tanh` curves, forward pass, and backpropagation step with live MSE loss. |
| 02 | **Tokens & 3D Embeddings** | **Three.js WebGL 3D semantic space** with `OrbitControls`, custom word projection into 3D, Top-5 cosine similarity neighbors, and **3D Vector Arithmetic** (`King − Man + Woman ≈ Queen`). |
| 03 | **Transformers** | Decoder-Only architecture flow (`Token + RoPE → RMSNorm → Grouped-Query Attention → SwiGLU FFN → LM Head`) with tensor shape and kernel inspector. |
| 04 | **Self-Attention** | Editable sentence input, 4 specialized attention heads (`Semantic`, `Positional`, `Coreference`, `Syntax`), `Causal Mask` toggle, and `QKᵀ / √d_k` heatmap. |
| 05 | **RAG** | Real-time vector search over knowledge chunks with `Top-K` and `Min Score` sliders, similarity scores, and grounded answers with citations. |
| 06 | **AI Agents** | Step-by-step **ReAct** reasoning loop simulator (`Thought → Action → Observation → Reflection → Answer`). |
| 07 | **MCP (Model Context Protocol)** | Interactive `Host ↔ MCP Router ↔ Servers` topology (`Filesystem`, `GitHub`, `PostgreSQL`, `Web Search`) with live `JSON-RPC 2.0` payload inspector. |
| 08 | **Interactive Playground** | Full sandbox with `Temperature`, `Top-K`, `Top-P` controls, instant local inference engine, and optional **OpenAI / Gemini API** live streaming. |

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/MinaevNik/Synapse.git
cd Synapse

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Build for production
npm run build
```

---

## О проекте (RU)

**SYNAPSE** — интерактивная инженерная витрина, наглядно объясняющая устройство современного искусственного интеллекта:
- **6-ступенчатый пайплайн инференса в реальном времени**: от токенизации и эмбеддингов до весов Attention, слоёв нейросети, Softmax-вероятностей и потоковой генерации ответа.
- **3D-пространство эмбеддингов (WebGL / Three.js)**: вращение, поиск, проекция собственных слов и векторная арифметика (`Король − Мужчина + Женщина ≈ Королева`).
- **8 интерактивных лабораторий**: Нейросети, Токены и 3D, Трансформеры, Self-Attention, RAG, AI-Агенты (ReAct), протокол MCP (`JSON-RPC 2.0`) и Interactive Playground с поддержкой локального движка и внешнего API (OpenAI / Gemini).
- **Двуязычный интерфейс (RU / EN)** с мгновенным переключением в шапке сайта.
