import React from 'react';
import { FileCheck2, GraduationCap, Package } from 'lucide-react';
import { NavView } from '../../types';

export type PackagesVisaSegment = 'packages' | 'visa' | 'student-visa';

interface PackagesVisaSegmentBarProps {
  activeSegment: PackagesVisaSegment;
  onNavigate?: (view: NavView, extra?: any) => void;
  className?: string;
}

const SEGMENTS: Array<{
  id: PackagesVisaSegment;
  label: string;
  shortLabel: string;
  subtitle: string;
  view: NavView;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  {
    id: 'packages',
    label: 'Holiday Packages',
    shortLabel: 'Packages',
    subtitle: 'Curated Asian tours & BDT rates',
    view: 'packages',
    icon: Package,
  },
  {
    id: 'visa',
    label: 'Tourist Visa',
    shortLabel: 'Tourist Visa',
    subtitle: 'Embassy & eVisa assistance',
    view: 'visa',
    icon: FileCheck2,
  },
  {
    id: 'student-visa',
    label: 'Student Visa',
    shortLabel: 'Student Visa',
    subtitle: 'Admissions & study abroad desk',
    view: 'student-visa',
    icon: GraduationCap,
  },
];

export const PackagesVisaSegmentBar: React.FC<PackagesVisaSegmentBarProps> = ({
  activeSegment,
  onNavigate,
  className = '',
}) => {
  return (
    <nav
      aria-label="Packages and Visa Sections"
      className={`section-toolbar rounded-[20px] p-1.5 bg-white/80 backdrop-blur-xl border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_0_0_1px_rgba(7,26,51,0.05),0_10px_28px_-12px_rgba(14,45,70,0.14)] ${className}`}
    >
      <div className="grid grid-cols-3 gap-1.5">
        {SEGMENTS.map((segment) => {
          const Icon = segment.icon;
          const isActive = activeSegment === segment.id;

          return (
            <button
              key={segment.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                if (!isActive && onNavigate) {
                  onNavigate(segment.view);
                }
              }}
              className={`group flex items-center justify-center sm:justify-start gap-2.5 px-3 sm:px-4 py-2.5 min-h-[46px] rounded-[14px] text-left transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#086788] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_18px_-6px_rgba(8,103,136,0.45)]'
                  : 'bg-transparent text-[#071A33] hover:bg-white/90 hover:text-[#086788]'
              }`}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-[10px] shrink-0 transition-colors ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'bg-[#086788]/10 text-[#086788] group-hover:bg-[#086788]/15'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs sm:text-sm font-semibold leading-tight truncate sm:hidden">
                  {segment.shortLabel}
                </span>
                <span className="hidden sm:block text-sm font-semibold leading-tight truncate">
                  {segment.label}
                </span>
                <span
                  className={`hidden md:block text-[11px] leading-snug truncate mt-0.5 ${
                    isActive ? 'text-white/80' : 'text-[#40576c]'
                  }`}
                >
                  {segment.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default PackagesVisaSegmentBar;
