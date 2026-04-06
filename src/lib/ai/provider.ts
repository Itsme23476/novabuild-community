import OpenAI from 'openai';
import type { AISettings, Message } from '../../types';
import { getSystemPrompt } from './prompts';

/**
 * Unified code generation function that supports multiple LLM providers.
 * Returns an async generator that yields text chunks as they stream in.
 */
export async function* generateCode(
  prompt: string,
  existingFiles: Record<string, string>,
  history: Message[],
  settings: AISettings
): AsyncGenerator<string> {
  const systemPrompt = getSystemPrompt(existingFiles);

  const messages = [
    ...history.slice(0, -1).map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user' as const, content: prompt },
  ];

  switch (settings.provider) {
    case 'openai':
      yield* streamOpenAI(systemPrompt, messages, settings);
      break;
    case 'anthropic':
      yield* streamAnthropic(systemPrompt, messages, settings);
      break;
    case 'google':
      yield* streamGoogle(systemPrompt, messages, settings);
      break;
    default:
      throw new Error(`Unknown provider: ${settings.provider}`);
  }
}

async function* streamOpenAI(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  settings: AISettings
): AsyncGenerator<string> {
  const client = new OpenAI({
    apiKey: settings.apiKey,
    dangerouslyAllowBrowser: true,
  });

  const stream = await client.chat.completions.create({
    model: settings.model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    stream: true,
    max_tokens: 16000,
    temperature: 0.7,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      yield delta;
    }
  }
}

async function* streamAnthropic(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  settings: AISettings
): AsyncGenerator<string> {
  // Anthropic SDK doesn't support browser directly, so we use the REST API
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 16000,
      system: systemPrompt,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Anthropic API error: ${error}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') return;
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            yield parsed.delta.text;
          }
        } catch {
          // Skip non-JSON lines
        }
      }
    }
  }
}

async function* streamGoogle(
  systemPrompt: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  settings: AISettings
): AsyncGenerator<string> {
  // Use Google's REST API for streaming
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${settings.model}:streamGenerateContent?alt=sse&key=${settings.apiKey}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        maxOutputTokens: 16000,
        temperature: 0.7,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Google API error: ${error}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        try {
          const parsed = JSON.parse(data);
          const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            yield text;
          }
        } catch {
          // Skip non-JSON lines
        }
      }
    }
  }
}
