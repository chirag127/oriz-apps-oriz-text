import { fetchProviderModels } from '@chirag127/oriz-ai';
import { describe, expect, it, vi } from 'vitest';

describe('AI settings model lists', () => {
  it('uses only the requested custom destination and returns provider-supplied model ids', async () => {
    const transport = vi.fn<typeof fetch>(async () => Response.json({ data: [
      { id: 'synthetic-model-a' }, { id: 'synthetic-model-a' }, { id: 'synthetic-model-b' },
    ] }));
    expect(transport).not.toHaveBeenCalled();
    await expect(fetchProviderModels('custom', {
      customUrl: 'https://models.example.invalid/v1', key: 'synthetic-key', fetch: transport,
    })).resolves.toEqual(['synthetic-model-a', 'synthetic-model-b']);
    expect(transport).toHaveBeenCalledWith('https://models.example.invalid/v1/models', expect.objectContaining({
      method: 'GET', headers: { authorization: 'Bearer synthetic-key' }, signal: expect.any(AbortSignal),
    }));
  });

  it('does not invent models on a failed custom request or probe an unconfigured destination', async () => {
    const transport = vi.fn<typeof fetch>(async () => { throw new Error('synthetic offline failure'); });
    await expect(fetchProviderModels('custom', { fetch: transport })).resolves.toEqual([]);
    expect(transport).not.toHaveBeenCalled();
    await expect(fetchProviderModels('custom', {
      customUrl: 'https://models.example.invalid/v1', fetch: transport,
    })).resolves.toEqual([]);
  });
});
