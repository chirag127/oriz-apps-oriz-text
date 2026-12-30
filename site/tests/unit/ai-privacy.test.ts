import { PROVIDERS } from '@chirag127/oriz-ai';
import { createAiSettingsStore, createSettingsClient, privacyFor } from '@chirag127/oriz-ai-settings';
import { describe, expect, it, vi } from 'vitest';
import { textAiFeature } from '@/components/ai/features';

describe('text AI privacy with configured Ollama', () => {
  it('enforces the rewrite floor and follows destination updates without contacting remote Ollama', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      Response.json({ choices: [{ message: { content: 'Synthetic answer' } }] }),
    );
    const store = createAiSettingsStore({ storage: null });
    store.update({
      enabled: Object.fromEntries(PROVIDERS.map(({ id }) => [id, id === 'ollama'])),
      order: ['ollama'],
      models: { ollama: 'synthetic-model' },
      ollamaUrl: 'https://remote.example.invalid',
      retries: { ollama: 0 },
    });
    const client = createSettingsClient(store, { fetch, storage: null, english: false });
    const request = (privacy: 'no-log' | 'local' | 'any') =>
      client.chat({ messages: [{ role: 'user', content: 'Synthetic input' }], privacy, stream: false }).text;
    try {
      const feature = textAiFeature('rewrite');
      expect(privacyFor(store.get(), 'rewrite', feature.floor)).toBe('no-log');
      await expect(request(privacyFor(store.get(), 'rewrite', feature.floor))).rejects.toThrow();
      store.update({ featurePrivacy: { rewrite: 'local' } });
      expect(privacyFor(store.get(), 'rewrite', feature.floor)).toBe('local');
      await expect(request(privacyFor(store.get(), 'rewrite', feature.floor))).rejects.toThrow();
      expect(fetch).not.toHaveBeenCalled();

      store.update({ ollamaUrl: 'http://127.0.0.1:11434' });
      await expect(request(privacyFor(store.get(), 'rewrite', feature.floor))).resolves.toBe('Synthetic answer');
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        'http://127.0.0.1:11434/v1/chat/completions',
        expect.objectContaining({ method: 'POST', redirect: 'error' }),
      );

      store.update({ ollamaUrl: 'https://remote.example.invalid' });
      await expect(request('any')).resolves.toBe('Synthetic answer');
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(fetch).toHaveBeenLastCalledWith(
        'https://remote.example.invalid/v1/chat/completions',
        expect.objectContaining({ method: 'POST' }),
      );
    } finally {
      client.dispose();
    }
  });
});
