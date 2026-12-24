import type { ReactNode } from 'react';

interface Props {
  href: string;
  className: string;
  children: ReactNode;
}

// Use full document navigation on Pages. Next's range prefetch can leave
// Chromium with only the first 64 bytes of a route on subsequent reloads.
export default function SiteLink({ href, className, children }: Props) {
  return (
    <a href={process.env.NEXT_PUBLIC_BASE_PATH + href} className={className}>
      {children}
    </a>
  );
}
