'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import Icon from '../atoms/Icon';

interface BreadcrumbProps {
  showDashboard?: boolean;
}

const Breadcrumb = ({ showDashboard = true }: BreadcrumbProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const segments = pathname.split('/').filter(Boolean);

  const subCategoryId = searchParams.get('subCategoryId');
  const itemId = searchParams.get('issueItemId');
  const collectItemId = searchParams.get('collectItemId');
  const issuedItemId = searchParams.get('issuedItemId');

  const params = new URLSearchParams();
  if (subCategoryId) params.set('subCategoryId', subCategoryId);
  if (itemId) params.set('issueItemId', itemId);
  if (collectItemId) params.set('collectItemId', collectItemId);
  if (issuedItemId) params.set('issuedItemId', issuedItemId);
  const queryString = params.toString() ? `?${params.toString()}` : '';

  const breadcrumbs = [
    ...(showDashboard
      ? [
          {
            label: 'Dashboard',
            href: '/dashboard',
          },
        ]
      : []),
    ...segments.map((segment, index) => {
      const href = '/' + segments.slice(0, index + 1).join('/') + queryString;

      const decoded = decodeURIComponent(segment);
      const label = decoded
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      return { label, href };
    }),
  ];

  return (
    <nav className="flex overflow-x-auto whitespace-nowrap" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-2 rtl:space-x-reverse">
        {breadcrumbs.map((item, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <li key={index} className="inline-flex items-center">
              {index > 0 && <Icon name="ArrowRight01Icon" className="text-slate" />}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center text-sm font-normal text-stone hover:text-secondary"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="ms-1 text-sm font-normal text-secondary">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
