import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TextShell } from '../../components/shell/TextShell';

const navigation = vi.hoisted(() => ({
  push: vi.fn(),
  selectResult: undefined as ((url: string) => void) | undefined,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: navigation.push }),
}));
vi.mock('@chirag127/ads', () => ({
  AdsProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('@chirag127/consent', () => ({
  Analytics: () => null,
  ConsentBanner: () => null,
  needsConsentBanner: () => false,
}));
vi.mock('@chirag127/oriz-shell/react', () => ({
  OrizPageFrame: ({ header }: { header: { search: { onNavigate: (url: string) => void } } }) => {
    navigation.selectResult = header.search.onNavigate;
    return null;
  },
}));

beforeEach(() => {
  navigation.push.mockClear();
  vi.stubGlobal('window', { location: new URL('https://oriz.in/text/') });
  const props = { nav: {}, footer: {}, brandIcon: null, children: null };
  renderToStaticMarkup(createElement(TextShell, props));
});

afterEach(() => vi.unstubAllGlobals());

describe('Pagefind result navigation into the Next base-path router', () => {
  it.each([
    ['/text/word-counter/', '/word-counter/'],
    [
      '/text/word-counter/?q=%2Ftext%2F&tag=a+b#results%20one',
      '/word-counter/?q=%2Ftext%2F&tag=a+b#results%20one',
    ],
    ['/text', '/'],
    ['/text?view=local#top', '/?view=local#top'],
    ['/text/#top', '/#top'],
    ['/word-counter/?q=words#count', '/word-counter/?q=words#count'],
    ['/textual/?q=/text/#text', '/textual/?q=/text/#text'],
    ['/text-editor/', '/text-editor/'],
    ['/text/text/word-counter/', '/text/word-counter/'],
    ['https://oriz.in/text/word-counter/?q=local#count', '/word-counter/?q=local#count'],
    ['word-counter/?q=local#count', '/word-counter/?q=local#count'],
  ])('routes %s to %s without duplicating or over-trimming the base', (url, expected) => {
    navigation.selectResult?.(url);
    expect(navigation.push).toHaveBeenCalledTimes(1);
    expect(navigation.push).toHaveBeenCalledWith(expected);
  });

  it.each([
    'https://example.invalid/text/word-counter/',
    '//example.invalid/text/word-counter/',
    'javascript:alert(1)',
    'data:text/html,unsafe',
    '/\\example.invalid/text/word-counter/',
    '/text//example.invalid/word-counter/',
    '/text/\\example.invalid/word-counter/',
    'http://[invalid',
  ])('does not navigate to unsafe or malformed result %s', (url) => {
    navigation.selectResult?.(url);
    expect(navigation.push).not.toHaveBeenCalled();
  });
});
