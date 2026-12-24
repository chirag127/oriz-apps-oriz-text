import type { IncomingMessage, RequestListener, ServerResponse } from 'node:http';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../../scripts/serve-out';

const server = vi.hoisted(() => ({ handler: undefined as RequestListener | undefined }));

vi.mock('node:http', () => ({
  createServer: (handler: RequestListener) => {
    server.handler = handler;
    return { listen: vi.fn() };
  },
}));

vi.mock('node:fs', () => ({
  existsSync: () => true,
  statSync: () => ({ isFile: () => true }),
  createReadStream: () => ({ pipe: (res: ServerResponse) => res.end('fixture') }),
}));

function request(path: string) {
  const res = {
    writeHead: vi.fn().mockReturnThis(),
    end: vi.fn().mockReturnThis(),
  };
  if (!server.handler) throw new Error('Preview handler not registered');
  server.handler({ url: path } as IncomingMessage, res as unknown as ServerResponse);
  return res;
}

beforeEach(() => vi.clearAllMocks());

describe('static preview request boundary', () => {
  it.each(['/text/%', '/text/%E0%A4%A', 'http://[invalid'])(
    'rejects malformed URL %s without interrupting later requests',
    (path) => {
      const bad = request(path);
      expect(bad.writeHead).toHaveBeenCalledWith(400, { 'content-type': 'text/plain' });
      expect(bad.end).toHaveBeenCalledWith('Bad URL');
      const valid = request('/text/');
      expect(valid.writeHead).toHaveBeenCalledWith(200, { 'content-type': 'text/html; charset=utf-8' });
      expect(valid.end).toHaveBeenCalledWith('fixture');
    },
  );

  it('preserves the base-path redirect and query', () => {
    const res = request('/text?view=local');
    expect(res.writeHead).toHaveBeenCalledWith(307, { location: '/text/?view=local' });
  });
});
