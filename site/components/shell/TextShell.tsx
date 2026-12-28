'use client';

import { AdsProvider } from '@chirag127/ads';
import { Analytics, ConsentBanner, needsConsentBanner } from '@chirag127/consent';
import type { SiteFooterProps, SiteNav } from '@chirag127/layout';
import { OrizPageFrame } from '@chirag127/oriz-shell/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

interface TextShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

const BASE_PATH = '/text';

const ANALYTICS = {
  cloudflareToken: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN,
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID,
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID,
  posthog:
    process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST
      ? { key: process.env.NEXT_PUBLIC_POSTHOG_KEY, host: process.env.NEXT_PUBLIC_POSTHOG_HOST }
      : undefined,
};

const SHOW_CONSENT = needsConsentBanner({
  gaId: ANALYTICS.ga4Id,
  clarityId: ANALYTICS.clarityId,
  posthog: ANALYTICS.posthog,
});

/** Client wrapper around the oriz-kit shell: supplies next/link, Pagefind search, consent and ads. */
export function TextShell({ nav, footer, brandIcon, children }: TextShellProps) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  return (
    <AdsProvider
      enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
      client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
    >
      <div className="oriz-shell">
        <OrizPageFrame
          sidebar={{
            label: nav.label,
            items: [...(nav.items ?? []), ...(nav.bottomItems ?? [])].map((item) => ({
              label: item.title,
              href: item.href,
            })),
            groups: nav.groups?.map((group) => ({
              label: group.title,
              collapsible: true,
              open: group.defaultOpen,
              items: group.items.map((item) => ({ label: item.title, href: item.href })),
            })),
          }}
          currentPath={pathname}
          linkComponent={Link}
          footer={{
            name: footer.brandName ?? 'Oriz Text',
            blurb: footer.tagline ?? '',
            columns: footer.columns?.map((column) => ({
              title: column.title,
              items: column.items.map((item) => ({ label: item.title, href: item.href })),
            })),
            bottom: footer.bottom,
          }}
          header={{
            name: 'Oriz Text',
            homeHref: '/',
            brandIcon,
            actions: <Link href="/settings/">AI settings</Link>,
            search: {
              bundlePath: `${BASE_PATH}/pagefind/`,
              placeholder: 'Search text tools…',
              onNavigate: (url) => {
                let destination: URL;
                try {
                  destination = new URL(url, window.location.href);
                } catch {
                  return;
                }
                if (destination.origin !== window.location.origin) return;

                // Pagefind includes the deployed base path; Next adds it to router hrefs.
                const path = destination.pathname;
                const route =
                  path === BASE_PATH
                    ? '/'
                    : path.startsWith(`${BASE_PATH}/`)
                      ? path.slice(BASE_PATH.length)
                      : path;
                // Removing the base must not turn a local path into a protocol-relative URL.
                if (route.startsWith('//')) return;
                router.push(`${route}${destination.search}${destination.hash}`);
              },
            },
          }}
        >
          {children}
        </OrizPageFrame>
      </div>
      <Analytics {...ANALYTICS} />
      {SHOW_CONSENT && <ConsentBanner privacyHref="/text/privacy/" />}
    </AdsProvider>
  );
}
