'use client';

import { AdsProvider } from '@chirag127/oriz-ads';
import type { SiteFooterProps, SiteNav } from '@chirag127/oriz-layout';
import { OrizPageFrame } from '@chirag127/oriz-react';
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

/** Client wrapper around the oriz-kit shell: supplies next/link, Pagefind search and inactive ads. */
export function TextShell({ nav, footer, brandIcon, children }: TextShellProps) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  return (
    <AdsProvider enabled={false} client={undefined} consentRevision={1} routeClass="sensitive">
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
    </AdsProvider>
  );
}
