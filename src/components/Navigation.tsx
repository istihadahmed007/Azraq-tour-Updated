import { recordPartnerEvent } from '../data/agencyConfig';
import { HOTEL_SITE } from '../utils/hotelSearch';
import { WhatsAppLink } from './WhatsAppLink';
import React, { useState, useEffect, useRef } from 'react';
import { NavView } from '../types';
import { useAuth } from '../context/AuthContext';
import { AzraqLogo } from './AzraqLogo';
import { UserAvatar } from './UserAvatar';
import {
  Plane,
  Building2,
  FileCheck2,
  Package,
  Compass,
  Users,
  Sparkles,
  Tag,
  Bell,
  User,
  LogOut,
  Heart,
  Search,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Globe,
  Home,
  CheckCheck,
  Clock,
  Ticket,
  Percent,
  GraduationCap,
} from 'lucide-react';

interface NavigationProps {
  currentView: NavView;
  onViewChange: (view: NavView) => void;
  brandTheme?: string;
  onToggleBrand?: () => void;
  onNewTripClick: () => void;
  savedTripsCount: number;
  onOpenQuote?: () => void;
  onOpenLocationFinder?: () => void;
  onOpenVoiceModal?: (initialTranscript?: string) => void;
}

interface TravelNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  type: 'flight' | 'visa' | 'buddy' | 'deal' | 'ai';
}

export const Navigation = React.forwardRef<HTMLElement, NavigationProps>(
  (
    {
      currentView,
      onViewChange,
      savedTripsCount,
      onOpenVoiceModal,
    },
    ref
  ) => {
    const { user, isGuest, openAuthModal, logout } = useAuth();
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
    const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);

    // Initial realistic notification list
    const [notifications, setNotifications] = useState<TravelNotification[]>([
      {
        id: 'n1',
        title: 'Price Drop Alert ✈️',
        message: 'Dhaka (DAC) → Bangkok (BKK) roundtrip dropped to ৳28,500 on US-Bangla.',
        time: '15m ago',
        unread: true,
        type: 'flight',
      },
      {
        id: 'n2',
        title: 'Visa Requirement Update',
        message: 'Thailand 60-day visa exemption confirmed for valid Bangladeshi passports.',
        time: '2h ago',
        unread: true,
        type: 'visa',
      },
      {
        id: 'n3',
        title: 'Travel Buddy Match',
        message: 'Afsana & 2 others are planning a Bali group tour in October.',
        time: '5h ago',
        unread: false,
        type: 'buddy',
      },
      {
        id: 'n4',
        title: 'Special Eid Holiday Offer',
        message: 'Save ৳8,000 on 5D4N Premium Kashmir Autumn packages.',
        time: '1d ago',
        unread: false,
        type: 'deal',
      },
    ]);

    const notifRef = useRef<HTMLDivElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const servicesRef = useRef<HTMLDivElement>(null);
    const servicesCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const openServicesMenu = () => {
      if (servicesCloseTimer.current) {
        clearTimeout(servicesCloseTimer.current);
        servicesCloseTimer.current = null;
      }
      setServicesDropdownOpen(true);
    };

    const scheduleCloseServicesMenu = () => {
      if (servicesCloseTimer.current) clearTimeout(servicesCloseTimer.current);
      servicesCloseTimer.current = setTimeout(() => {
        setServicesDropdownOpen(false);
      }, 140);
    };

    // Handle scroll state for transparent-to-solid transition
    useEffect(() => {
      const handleScroll = () => {
        const scrollPosition = window.scrollY;
        setIsScrolled(scrollPosition > 24);
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll(); // Initial check

      return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Handle outside clicks for dropdowns
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
          setNotifDropdownOpen(false);
        }
        if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
          setUserDropdownOpen(false);
        }
        if (servicesRef.current && !servicesRef.current.contains(event.target as Node)) {
          setServicesDropdownOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        if (servicesCloseTimer.current) clearTimeout(servicesCloseTimer.current);
      };
    }, []);

    // Keyboard shortcut for Smart Search (Cmd+K / Ctrl+K) and Escape to close dropdowns
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setNotifDropdownOpen(false);
          setUserDropdownOpen(false);
          setServicesDropdownOpen(false);
          setMobileMenuOpen(false);
        }
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          handleNavigate('search');
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const unreadCount = notifications.filter((n) => n.unread).length;

    const handleNavigate = (view: NavView, extra?: { scrollToSection?: string }) => {
      onViewChange(view);
      setMobileMenuOpen(false);
      setUserDropdownOpen(false);
      setNotifDropdownOpen(false);
      setServicesDropdownOpen(false);

      if (extra?.scrollToSection) {
        setTimeout(() => {
          const el = document.getElementById(extra.scrollToSection!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    const markAllNotifsRead = () => {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    };

    interface DesktopNavItem {
      id: string;
      label: string;
      icon: React.ReactNode;
      segment: 'discover' | 'book' | 'connect';
      view?: NavView;
      isActive?: boolean;
      isExternal?: boolean;
      href?: string;
      onClick?: () => void;
      subItems?: Array<{
        id: string;
        label: string;
        description: string;
        icon: React.ReactNode;
        view: NavView;
        isActive: boolean;
      }>;
    }

    const exploreActive = ['destinations', 'destination-detail', 'guides', 'guide-detail', 'itineraries', 'itinerary-detail'].includes(currentView);
    const packagesActive = currentView === 'packages';
    const touristVisaActive = currentView === 'visa' || currentView === 'visa-detail';
    const studentVisaActive = currentView.startsWith('student-visa');
    const packagesAndVisaActive = packagesActive || touristVisaActive || studentVisaActive;

    const packagesVisaSubItems = [
      {
        id: 'packages',
        label: 'Holiday Packages',
        description: 'Curated Asian tours & verified BDT itineraries',
        icon: <Package className="w-4 h-4" />,
        view: 'packages' as NavView,
        isActive: packagesActive,
      },
      {
        id: 'visa',
        label: 'Tourist Visa',
        description: 'Embassy checklists, fees & Dhaka visa filing',
        icon: <FileCheck2 className="w-4 h-4" />,
        view: 'visa' as NavView,
        isActive: touristVisaActive,
      },
      {
        id: 'student-visa',
        label: 'Student Visa',
        description: 'University admissions & study abroad desk',
        icon: <GraduationCap className="w-4 h-4" />,
        view: 'student-visa' as NavView,
        isActive: studentVisaActive,
      },
    ];

    const desktopNavItems: DesktopNavItem[] = [
      {
        id: 'explore',
        label: 'Explore',
        segment: 'discover',
        icon: <Compass className="w-4 h-4" />,
        view: 'destinations' as NavView,
        isActive: exploreActive,
      },
      {
        id: 'flights',
        label: 'Flights',
        segment: 'book',
        icon: <Plane className="w-4 h-4" />,
        isExternal: true,
        href: 'https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt',
      },
      {
        id: 'hotels',
        label: 'Hotels',
        segment: 'book',
        icon: <Building2 className="w-4 h-4" />,
        isExternal: true,
        href: HOTEL_SITE,
      },
      {
        id: 'packages-visa',
        label: 'Packages & Visa',
        segment: 'book',
        icon: <Package className="w-4 h-4" />,
        view: 'packages' as NavView,
        isActive: packagesAndVisaActive,
        subItems: packagesVisaSubItems,
      },
      {
        id: 'planner',
        label: 'Trip Planner',
        segment: 'connect',
        icon: <Sparkles className="w-4 h-4" />,
        view: 'ai-planner' as NavView,
        isActive: currentView === 'planner' || currentView === 'ai-planner',
      },
      {
        id: 'buddies',
        label: 'Travel Buddies',
        segment: 'connect',
        icon: <Users className="w-4 h-4" />,
        view: 'feed' as NavView,
        isActive: currentView === 'feed',
      },
    ];

    const mobilePrimaryLinks = desktopNavItems.filter((item) => item.id !== 'packages-visa');

    // Mobile Bottom Navigation Items (5 items)
    const mobileBottomTabs = [
      {
        id: 'home',
        label: 'Home',
        icon: <Home className="w-5 h-5" />,
        view: 'discover' as NavView,
        isActive: currentView === 'discover',
      },
      {
        id: 'explore',
        label: 'Explore',
        icon: <Compass className="w-5 h-5" />,
        view: 'destinations' as NavView,
        isActive: exploreActive,
      },
      {
        id: 'buddies',
        label: 'Buddies',
        icon: <Users className="w-5 h-5" />,
        view: 'feed' as NavView,
        isActive: currentView === 'feed',
      },
      {
        id: 'ai',
        label: 'AI',
        icon: <Sparkles className="w-5 h-5" />,
        view: 'ai-planner' as NavView,
        isActive: currentView === 'planner' || currentView === 'ai-planner',

      },
      {
        id: 'profile',
        label: 'Profile',
        icon: <User className="w-5 h-5" />,
        view: 'profile' as NavView,
        isActive: currentView === 'profile',
        requiresAuth: true,
      },
    ];

    return (
      <>
        {/* ========================================================================= */}
        {/* DESKTOP & TOP NAVBAR */}
        {/* ========================================================================= */}
        <header
          ref={ref}
          id="main-navigation-header"
          data-scrolled={isScrolled}
          className={`sticky top-0 left-0 right-0 w-full z-50 transition-all duration-200 backdrop-blur-xl text-[#071A33] border-b ${
            isScrolled
              ? 'bg-white/80 border-white/80 shadow-[0_8px_28px_rgba(7,26,51,0.08)]'
              : 'bg-white/62 border-white/65 shadow-[inset_0_-1px_0_rgba(255,255,255,0.65)]'
          }`}
        >
          <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-4 lg:px-6 2xl:px-8">
            <div className="site-toolbar h-[72px] lg:h-[4.5rem] flex items-center justify-between gap-2 sm:gap-3 xl:gap-4">
              
              {/* BRAND AREA — Official Azraq Trips Brand Lockup */}
              <button
                type="button"
                onClick={() => handleNavigate('discover')}
                className="flex items-center cursor-pointer text-left group shrink-0 focus:outline-none py-1 select-none"
                aria-label="Azraq Trips Home"
              >
                <span className="inline-flex items-center px-2 sm:px-2.5 py-1 rounded-xl bg-white/90 group-hover:bg-white border border-white shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_10px_rgba(7,26,51,0.06)] transition-all duration-200">
                  <AzraqLogo size="nav" priority surface="transparent" />
                </span>
              </button>

              {/* DESKTOP NAVIGATION LINKS — Cleanly Segmented */}
              <nav aria-label="Main navigation" className="site-links hidden lg:flex items-center shrink-0">
                {desktopNavItems.map((item, idx) => {
                  const isActive = !!item.isActive;
                  const prevItem = idx > 0 ? desktopNavItems[idx - 1] : null;
                  const showDivider = prevItem && prevItem.segment !== item.segment;

                  if (item.subItems && item.subItems.length > 0) {
                    return (
                      <React.Fragment key={item.id}>
                        {showDivider && (
                          <span
                            className="nav-segment-divider hidden xl:block h-5 w-px bg-[#071A33]/12 mx-1.5 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <div
                          ref={servicesRef}
                          className="nav-dropdown-wrapper relative shrink-0"
                          onMouseEnter={openServicesMenu}
                          onMouseLeave={scheduleCloseServicesMenu}
                        >
                          <button
                            type="button"
                            aria-current={isActive ? 'page' : undefined}
                            aria-expanded={servicesDropdownOpen}
                            aria-haspopup="true"
                            onClick={() => {
                              setNotifDropdownOpen(false);
                              setUserDropdownOpen(false);
                              setServicesDropdownOpen((prev) => !prev);
                            }}
                            className={`nav-link-trigger group relative flex items-center gap-1.5 min-h-[44px] px-2.5 2xl:px-3.5 py-1.5 rounded-xl text-[15px] font-medium transition-all duration-200 whitespace-nowrap cursor-pointer shrink-0 ${
                              isActive || servicesDropdownOpen
                                ? 'bg-white/88 text-[#071A33] font-semibold border border-white shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_8px_rgba(7,26,51,0.06)]'
                                : 'text-[#071A33]/80 hover:text-[#071A33] hover:bg-white/65 border border-transparent hover:border-white/75'
                            }`}
                          >
                            <span
                              className={`transition-colors ${
                                isActive || servicesDropdownOpen
                                  ? 'text-[#086788]'
                                  : 'text-slate-500 group-hover:text-[#086788]'
                              }`}
                            >
                              {item.icon}
                            </span>
                            <span>{item.label}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 text-[#086788]/75 transition-transform duration-200 ${
                                servicesDropdownOpen ? 'rotate-180 text-[#086788]' : ''
                              }`}
                            />

                            {isActive && (
                              <span
                                className="absolute bottom-0.5 left-3 right-3 h-[2px] bg-[#17BEBB] rounded-full"
                                aria-hidden="true"
                              />
                            )}
                          </button>

                          {servicesDropdownOpen && (
                            <div
                              role="menu"
                              aria-label="Packages and Visa segments"
                              className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+10px)] w-[328px] rounded-[20px] bg-white/95 backdrop-blur-2xl border border-white shadow-[0_20px_50px_-14px_rgba(7,26,51,0.22),0_0_0_1px_rgba(7,26,51,0.06)] p-2 z-50 animate-fadeIn"
                            >
                              <div className="px-3 pt-1.5 pb-2 flex items-center justify-between border-b border-[#071A33]/8 mb-1.5">
                                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#086788]">
                                  Packages &amp; Visa Center
                                </span>
                                <span className="text-[11px] font-medium text-[#40576c]">
                                  3 Segments
                                </span>
                              </div>
                              <div className="flex flex-col gap-1">
                                {item.subItems.map((sub) => (
                                  <button
                                    key={sub.id}
                                    type="button"
                                    role="menuitem"
                                    aria-current={sub.isActive ? 'page' : undefined}
                                    onClick={() => handleNavigate(sub.view)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[52px] rounded-[14px] text-left transition-all duration-150 cursor-pointer ${
                                      sub.isActive
                                        ? 'bg-[#EAF7F8] text-[#071A33] ring-1 ring-[#086788]/25'
                                        : 'text-[#071A33] hover:bg-[#F3F8FB]'
                                    }`}
                                  >
                                    <span
                                      className={`w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0 transition-colors ${
                                        sub.isActive
                                          ? 'bg-[#086788] text-white'
                                          : 'bg-[#086788]/10 text-[#086788]'
                                      }`}
                                    >
                                      {sub.icon}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="flex items-center justify-between gap-2">
                                        <span className="text-[14px] font-semibold text-[#111322] leading-tight">
                                          {sub.label}
                                        </span>
                                        {sub.isActive && (
                                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#086788]/12 text-[#086788]">
                                            Active
                                          </span>
                                        )}
                                      </span>
                                      <span className="block text-[12px] text-[#40576c] leading-snug mt-0.5 truncate">
                                        {sub.description}
                                      </span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </React.Fragment>
                    );
                  }

                  if (item.isExternal && item.href) {
                    return (
                      <React.Fragment key={item.id}>
                        {showDivider && (
                          <span
                            className="nav-segment-divider hidden xl:block h-5 w-px bg-[#071A33]/12 mx-1.5 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <a
                          href={item.href}
                          onClick={() => {
                            if (item.id === 'hotels') recordPartnerEvent('hotel');
                          }}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative flex items-center gap-1.5 min-h-[44px] px-2.5 2xl:px-3.5 py-1.5 rounded-xl text-[15px] font-medium transition-all duration-200 whitespace-nowrap cursor-pointer text-[#071A33]/80 hover:text-[#071A33] hover:bg-white/70 border border-transparent hover:border-white/80 shrink-0"
                        >
                          <span className="text-[#086788]/80 group-hover:text-[#086788] transition-colors">
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </React.Fragment>
                    );
                  }

                  return (
                    <React.Fragment key={item.id}>
                      {showDivider && (
                        <span
                          className="nav-segment-divider hidden xl:block h-5 w-px bg-[#071A33]/12 mx-1.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <button
                        aria-current={isActive ? 'page' : undefined}
                        type="button"
                        onClick={() => {
                          if (item.onClick) {
                            item.onClick();
                          } else if (item.view) {
                            handleNavigate(item.view);
                          }
                        }}
                        className={`group relative flex items-center gap-1.5 min-h-[44px] px-2.5 2xl:px-3.5 py-1.5 rounded-xl text-[15px] font-medium transition-all duration-200 whitespace-nowrap cursor-pointer shrink-0 ${
                          isActive
                            ? 'bg-white/88 text-[#071A33] font-semibold border border-white shadow-[inset_0_1px_0_rgba(255,255,255,1),0_2px_8px_rgba(7,26,51,0.06)]'
                            : 'text-[#071A33]/80 hover:text-[#071A33] hover:bg-white/65 border border-transparent hover:border-white/75'
                        }`}
                      >
                        <span
                          className={`transition-colors ${
                            isActive
                              ? 'text-[#086788]'
                              : 'text-slate-500 group-hover:text-[#086788]'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span>{item.label}</span>

                        {/* Active Teal Accent Bar */}
                        {isActive && (
                          <span
                            className="absolute bottom-0.5 left-3 right-3 h-[2px] bg-[#17BEBB] rounded-full"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </React.Fragment>
                  );
                })}
              </nav>

              {/* RIGHT SIDE UTILITIES */}
              <div className="site-tools flex items-center gap-0 sm:gap-1 2xl:gap-2 shrink-0 ml-auto">
                
                {/* Search Quick Action (Desktop & Tablet) */}
                <button
                  type="button"
                  onClick={() => handleNavigate('search')}
                  className={`hidden sm:flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] p-2.5 2xl:px-3 2xl:py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                    currentView === 'search'
                      ? 'bg-[#17BEBB] text-[#071A33] border-[#17BEBB] shadow-xs'
                      : 'bg-white/65 hover:bg-white/90 text-[#071A33] border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                  }`}
                  title="Search flights, packages, visas (⌘K)"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4 text-[#086788]" />
                </button>

                <WhatsAppLink />
                {/* NOTIFICATION BELL */}
                <div className="relative shrink-0" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                    }}
                    className={`relative p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-all cursor-pointer shrink-0 ${
                      notifDropdownOpen
                        ? 'bg-[#17BEBB]/20 text-[#071A33] border-[#17BEBB]'
                        : 'bg-white/65 hover:bg-white/90 text-[#071A33] border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                    }`}
                    aria-expanded={notifDropdownOpen} aria-label="View notifications"
                    title="Travel Alerts & Notifications"
                  >
                    <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#086788] text-white text-[10px] font-semibold rounded-full flex items-center justify-center border border-white tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* NOTIFICATION POPOVER */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-96 max-md:fixed max-md:inset-x-3 max-md:top-14 max-md:w-auto max-md:mx-auto max-w-sm max-h-[calc(100dvh-6rem)] max-md:max-h-[calc(100dvh-9rem-env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-2xl border border-slate-200 text-slate-800 py-3 z-50 animate-fadeIn">
                      <div className="px-3 pb-2.5 border-b border-slate-100 flex flex-wrap gap-2 items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-[#17BEBB]" />
                          <span className="text-sm font-bold text-slate-900">Notifications</span>
                          {unreadCount > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#17BEBB]/20 text-[#073B4C]">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotifsRead}
                            className="text-[11px] font-semibold text-[#086788] hover:text-[#17BEBB] flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Mark all read</span>
                          </button>
                        )}
                      </div>

                      {/* Notification List */}
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 cursor-pointer ${
                              notif.unread ? 'bg-sky-50/50' : ''
                            }`}
                            onClick={() => {
                              setNotifications((prev) =>
                                prev.map((n) =>
                                  n.id === notif.id ? { ...n, unread: false } : n
                                )
                              );
                              if (notif.type === 'flight') {
                                window.open(
                                  'https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt',
                                  '_blank'
                                );
                              } else if (notif.type === 'visa') {
                                handleNavigate('visa');
                              } else if (notif.type === 'buddy') {
                                handleNavigate('feed');
                              } else if (notif.type === 'deal') {
                                handleNavigate('packages');
                              }
                              setNotifDropdownOpen(false);
                            }}
                          >
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                notif.type === 'flight'
                                  ? 'bg-sky-100 text-sky-600'
                                  : notif.type === 'visa'
                                  ? 'bg-emerald-100 text-emerald-600'
                                  : notif.type === 'buddy'
                                  ? 'bg-purple-100 text-purple-600'
                                  : 'bg-amber-100 text-amber-600'
                              }`}
                            >
                              {notif.type === 'flight' && <Plane className="w-4 h-4" />}
                              {notif.type === 'visa' && <FileCheck2 className="w-4 h-4" />}
                              {notif.type === 'buddy' && <Users className="w-4 h-4" />}
                              {notif.type === 'deal' && <Tag className="w-4 h-4" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {notif.title}
                                </p>
                                <span className="text-[10px] text-slate-400 flex items-center gap-0.5 shrink-0">
                                  <Clock className="w-2.5 h-2.5" />
                                  {notif.time}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 leading-snug line-clamp-2">
                                {notif.message}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="px-4 pt-2.5 border-t border-slate-100 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            handleNavigate('discover');
                            setNotifDropdownOpen(false);
                          }}
                          className="text-xs font-bold text-[#086788] hover:text-[#17BEBB] transition-colors"
                        >
                          View all travel deals & updates
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* USER PROFILE OR SIGN IN CTA */}
                {!isGuest && user ? (
                  /* AUTHENTICATED USER AVATAR & DROPDOWN */
                  <div className="relative shrink-0" ref={userMenuRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setUserDropdownOpen(!userDropdownOpen);
                        setNotifDropdownOpen(false);
                      }}
                      className={`flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border transition-all cursor-pointer select-none min-h-[44px] ${
                        userDropdownOpen || currentView === 'profile'
                          ? 'bg-[#EAF7F8] text-[#071A33] border-[#17BEBB] font-bold shadow-xs'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#071A33]'
                      }`}
                      title="User Account"
                    >
                      <UserAvatar
                        photoURL={user?.photoURL}
                        name={user?.fullName}
                        email={user?.email}
                        size="sm"
                        className="rounded-lg border border-white/40 shadow-xs"
                      />
                      <span className="text-xs font-bold max-w-[90px] sm:max-w-[120px] truncate hidden sm:inline">
                        {user?.fullName?.split(' ')[0] || 'Traveler'}
                      </span>
                    </button>

                    {/* Account Dropdown Menu */}
                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-60 max-md:fixed max-md:top-14 max-md:right-3 max-h-[calc(100dvh-9rem-env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-slate-200 text-slate-800 py-2 z-50 animate-fadeIn">
                        <div className="px-4 py-3 border-b border-slate-100">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {user?.fullName || 'Valued Traveler'}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                        </div>

                        <div className="py-1.5">
                          <button
                            type="button"
                            onClick={() => handleNavigate('profile')}
                            className="w-full px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#071A33] flex items-center gap-2.5 cursor-pointer text-left transition-colors"
                          >
                            <User className="w-4 h-4 text-[#17BEBB]" />
                            <span>My Profile & Bookings</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavigate('profile')}
                            className="w-full px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#071A33] flex items-center justify-between cursor-pointer text-left transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <Heart className="w-4 h-4 text-[#0D9488]" />
                              <span>Saved Trips</span>
                            </div>
                            {savedTripsCount > 0 && (
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-teal-50 text-teal-700 rounded-full">
                                {savedTripsCount}
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavigate('ai-planner')}
                            className="w-full px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#071A33] flex items-center gap-2.5 cursor-pointer text-left transition-colors"
                          >
                            <Sparkles className="w-4 h-4 text-teal-600" />
                            <span>AI Trip Planner</span>
                          </button>
                        </div>

                        <div className="border-t border-slate-100 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              logout();
                              setUserDropdownOpen(false);
                            }}
                            className="w-full px-4 py-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer text-left transition-colors"
                          >
                            <LogOut className="w-4 h-4 text-rose-500" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* SIGN IN & REGISTER */
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-2.5 sm:px-3.5 py-1.5 min-h-[44px] rounded-[14px] text-sm font-semibold bg-sea text-white hover:bg-[#054d69] sm:bg-white/75 sm:text-[#071A33] sm:border sm:border-white/85 sm:hover:bg-white transition-all cursor-pointer shrink-0 whitespace-nowrap flex items-center"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('register')}
                      className="hidden sm:inline-flex items-center px-3.5 sm:px-4 py-1.5 min-h-[44px] rounded-[14px] text-xs font-semibold text-white bg-sea hover:bg-[#054d69] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(8,103,136,0.22)] transition-all cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Create Account
                    </button>
                  </div>
                )}

                {/* Mobile Drawer Toggle */}
                <button
                  type="button"
                  aria-expanded={mobileMenuOpen}
                  onClick={() => {
                    setNotifDropdownOpen(false);
                    setUserDropdownOpen(false);
                    setMobileMenuOpen(!mobileMenuOpen);
                  }}
                  className="lg:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#071A33] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* SECONDARY MOBILE / TABLET DRAWER */}
          {mobileMenuOpen && (
            <div className="lg:hidden max-h-[calc(100dvh-9rem-env(safe-area-inset-bottom,0px))] md:max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-white/60 bg-white/95 backdrop-blur-2xl px-4 pt-4 pb-6 space-y-4 shadow-[0_18px_40px_rgba(7,26,51,0.12)] text-slate-800">
              {/* Segment 1: Explore, Flights & Hotels */}
              <div className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#086788]">
                  Discover &amp; Book
                </p>
                <div className="flex flex-col gap-1">
                  {mobilePrimaryLinks
                    .filter((item) => item.segment !== 'connect')
                    .map((item) => (
                      <button
                        key={item.id}
                        aria-current={item.isActive ? 'page' : undefined}
                        type="button"
                        onClick={() => {
                          if (item.isExternal && item.href) {
                            if (item.id === 'hotels') recordPartnerEvent('hotel');
                            window.open(item.href, '_blank', 'noopener');
                          } else if (item.onClick) {
                            item.onClick();
                          } else if (item.view) {
                            handleNavigate(item.view);
                          }
                          setMobileMenuOpen(false);
                        }}
                        className={`flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left min-h-[44px] ${
                          item.isActive
                            ? 'bg-teal-50 text-[#073B4C] font-semibold border border-teal-200'
                            : 'text-slate-700 hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={item.isActive ? 'text-[#086788]' : 'text-slate-400'}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                    ))}
                </div>
              </div>

              {/* Segment 2: Combined Packages & Visa (3 Segments) */}
              <div className="rounded-2xl bg-[#F3F8FB]/90 border border-[#d8e5ed] p-2.5 space-y-1.5">
                <div className="px-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#086788]">
                    Packages &amp; Visa
                  </span>
                  <span className="text-[11px] text-[#40576c]">3 Segments</span>
                </div>
                <div className="flex flex-col gap-1">
                  {packagesVisaSubItems.map((sub) => (
                    <button
                      key={sub.id}
                      aria-current={sub.isActive ? 'page' : undefined}
                      type="button"
                      onClick={() => {
                        handleNavigate(sub.view);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left min-h-[44px] ${
                        sub.isActive
                          ? 'bg-white text-[#071A33] font-semibold border border-[#086788]/25 shadow-xs'
                          : 'text-[#071A33]/85 hover:bg-white/80'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            sub.isActive
                              ? 'bg-[#086788] text-white'
                              : 'bg-white text-[#086788]'
                          }`}
                        >
                          {sub.icon}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight">
                            {sub.label}
                          </span>
                          <span className="block text-[11px] text-[#40576c] truncate">
                            {sub.description}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Segment 3: AI Planner & Travel Buddies */}
              <div className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#086788]">
                  Plan &amp; Community
                </p>
                <div className="flex flex-col gap-1">
                  {mobilePrimaryLinks
                    .filter((item) => item.segment === 'connect')
                    .map((item) => (
                      <button
                        key={item.id}
                        aria-current={item.isActive ? 'page' : undefined}
                        type="button"
                        onClick={() => {
                          if (item.onClick) {
                            item.onClick();
                          } else if (item.view) {
                            handleNavigate(item.view);
                          }
                          setMobileMenuOpen(false);
                        }}
                        className={`flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left min-h-[44px] ${
                          item.isActive
                            ? 'bg-teal-50 text-[#073B4C] font-semibold border border-teal-200'
                            : 'text-slate-700 hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={item.isActive ? 'text-[#086788]' : 'text-slate-400'}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </button>
                    ))}
                </div>
              </div>

              {/* Mobile CTA */}
              <button
                type="button"
                onClick={() => {
                  handleNavigate('ai-planner');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-[#071A33] text-white text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#17BEBB]" />
                <span>Start AI Trip Plan</span>
              </button>

              <a href="/help" className="block px-4 py-3 font-semibold text-teal-800">Booking Help Center</a>
              {/* Contact Desk */}
              <div className="flex items-center justify-between text-xs text-slate-600 px-3.5 py-2.5 bg-white/60 backdrop-blur-md rounded-xl border border-white/60">
                <span className="flex items-center gap-1.5 font-medium text-[#071A33]">
                  <Globe className="w-3.5 h-3.5 text-[#17BEBB]" />
                  BDT (৳) · Dhaka Desk
                </span>
                <span className="flex items-center gap-1 text-slate-600 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  Verified Agency
                </span>
              </div>
            </div>
          )}
        </header>

        {/* ========================================================================= */}
        {/* MOBILE BOTTOM NAVIGATION (Fixed bottom, safe area, touch friendly)        */}
        {/* ========================================================================= */}
        <nav
          id="mobile-bottom-nav"
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/75 backdrop-blur-2xl border-t border-white/60 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_30px_rgba(0,0,0,0.06)]"
        >
          {mobileBottomTabs.map((tab) => {
            const isActive = tab.isActive;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.requiresAuth && isGuest) {
                    openAuthModal('login');
                  } else {
                    handleNavigate(tab.view);
                  }
                }}
                className={`relative flex flex-col items-center justify-center min-h-[48px] min-w-[44px] flex-1 px-0 py-1 rounded-xl transition-all cursor-pointer touch-manipulation select-none ${
                  isActive
                    ? 'bg-mist text-sea font-bold'
                    : 'text-slate-500 hover:text-slate-900 font-medium'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={isActive ? 'text-sea' : 'text-slate-600'}>
                  {tab.icon}
                </span>

                <span
                  className={`text-[12px] tracking-tight mt-1 transition-colors ${
                    isActive ? 'text-sea font-bold' : 'text-slate-500'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
          <WhatsAppLink mobile />
        </nav>
      </>
    );
  }
);

Navigation.displayName = 'Navigation';
export default Navigation;
