import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { SITE_URL } from '../lib/seo';

export interface BreadcrumbItem {
  name: string;
  url?: string;
  onClick?: () => void;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  tone?: 'light' | 'dark';
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '', tone }) => {
  const isDark =
    tone === 'dark' ||
    className.includes('text-white') ||
    className.includes('text-slate-200') ||
    className.includes('text-slate-300');

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url ? (item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url.startsWith('/') ? item.url : `/${item.url}`}`) : undefined,
    })),
  };

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center text-xs sm:text-sm font-medium py-2.5 overflow-x-auto no-scrollbar ${
        isDark ? 'text-slate-300' : 'text-slate-500'
      } ${className}`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData).replace(/</g, '\\u003c') }}
      />
      <ol className="flex items-center space-x-1.5 sm:space-x-2 whitespace-nowrap">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isFirst = index === 0;

          return (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <ChevronRight
                  className={`w-3.5 h-3.5 mx-1 sm:mx-1.5 shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
              )}
              {isLast ? (
                <span
                  className={`font-semibold truncate max-w-[220px] sm:max-w-none ${
                    isDark ? 'text-white' : 'text-[#071A33]'
                  }`}
                  aria-current="page"
                >
                  {item.name}
                </span>
              ) : item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className={`flex items-center gap-1 transition-colors cursor-pointer ${
                    isDark ? 'text-slate-300 hover:text-[#17BEBB]' : 'text-slate-600 hover:text-[#086788]'
                  }`}
                >
                  {isFirst && <Home className={`w-3.5 h-3.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />}
                  <span>{item.name}</span>
                </button>
              ) : item.url ? (
                <a
                  href={item.url}
                  className={`flex items-center gap-1 transition-colors ${
                    isDark ? 'text-slate-300 hover:text-[#17BEBB]' : 'text-slate-600 hover:text-[#086788]'
                  }`}
                >
                  {isFirst && <Home className={`w-3.5 h-3.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />}
                  <span>{item.name}</span>
                </a>
              ) : (
                <span className={`flex items-center gap-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {isFirst && <Home className={`w-3.5 h-3.5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />}
                  <span>{item.name}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
