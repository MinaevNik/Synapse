export type LlmProvider = 'local' | 'openai' | 'gemini';

export interface LlmConfig {
  provider: LlmProvider;
  apiKey: string;
  model: string;
  temperature: number;
  topP: number;
}

export async function callExternalLlm(
  prompt: string,
  config: LlmConfig,
  lang: 'ru' | 'en'
): Promise<string> {
  const systemPrompt =
    lang === 'ru'
      ? 'Ты — SYNAPSE AI Lab, технический ассистент. Отвечай кратко, точно и структурированно (2-4 предложения).'
      : 'You are SYNAPSE AI Lab, a technical assistant. Answer concisely, accurately, and clearly (2-4 sentences).';

  if (config.provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: config.model || 'gpt-4o-mini',
        temperature: config.temperature,
        top_p: config.topP,
        max_tokens: 220,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI API ${res.status}: ${errText.slice(0, 160)}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || '';
  }

  if (config.provider === 'gemini') {
    const modelName = config.model || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: config.temperature,
          topP: config.topP,
          maxOutputTokens: 220,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 160)}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  }

  throw new Error('Local provider selected');
}
