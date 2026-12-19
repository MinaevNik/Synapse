import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroPipeline } from './components/HeroPipeline';
import { NeuralNetworksSection } from './components/sections/NeuralNetworksSection';
import { EmbeddingsSection } from './components/sections/EmbeddingsSection';
import { TransformersSection } from './components/sections/TransformersSection';
import { AttentionSection } from './components/sections/AttentionSection';
import { RagSection } from './components/sections/RagSection';
import { AgentsSection } from './components/sections/AgentsSection';
import { McpSection } from './components/sections/McpSection';
import { PlaygroundSection } from './components/sections/PlaygroundSection';
import { translations, useLanguage } from './i18n/LanguageContext';

const SECTION_IDS = [
  'hero',
  'neural-networks',
  'embeddings',
  'transformers',
  'attention',
  'rag',
  'agents',
  'mcp',
  'playground',
];

export function App() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>('hero');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#040508] text-slate-100 selection:bg-sky-500/30 selection:text-sky-200">
      <Navbar activeSection={activeSection} />

      <main>
        <HeroPipeline />
        <NeuralNetworksSection />
        <EmbeddingsSection />
        <TransformersSection />
        <AttentionSection />
        <RagSection />
        <AgentsSection />
        <McpSection />
        <PlaygroundSection />
      </main>

      <footer className="border-t border-white/[0.07] py-10 bg-[#030406]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div>
            <span className="text-white font-semibold">SYNAPSE</span> ·{' '}
            {t(translations.footer.tagline)}
          </div>
          <div>{t(translations.footer.stack)}</div>
        </div>
      </footer>
    </div>
  );
}

export default App;
