import React, { useState, lazy, Suspense } from 'react';
import { Destination, TourPackage } from '../types';
import { useAuth } from '../context/AuthContext';
import { usePackages } from '../context/PackageContext';
import { FlightSearchParams } from './AzraqTripFinder';
import type { StructuredVoiceTripData } from './VoiceTripModal';

const VoiceTripModal = lazy(() => import('./VoiceTripModal').then((m) => ({ default: m.VoiceTripModal })));
import { SEOHead } from './SEOHead';
import { getOrganizationSchema } from '../lib/seo';
import { PartnerQuickLinks } from './PartnerQuickLinks';

// Composed Home Section Components
import { HomeHero } from './home/HomeHero';
import { TrustStrip } from './home/TrustStrip';
import { DestinationSection } from './home/DestinationSection';
import { ServiceGrid } from './home/ServiceGrid';
import { FeaturedPackagesSection } from './home/FeaturedPackagesSection';
import { VoicePlannerBanner } from './home/VoicePlannerBanner';
import { VisaAssistanceSection } from './home/VisaAssistanceSection';
import { FlightWorkflowSection } from './home/FlightWorkflowSection';
import { TravelEssentialsSection } from './home/TravelEssentialsSection';
import { WhyAzraqSection } from './home/WhyAzraqSection';
import { EditorialStoriesSection } from './home/EditorialStoriesSection';
import { TravelBuddiesPreview } from './home/TravelBuddiesPreview';
import { FinalTravelCta } from './home/FinalTravelCta';

interface DiscoverViewProps {
  destinations: Destination[];
  onSelectDestination: (destination: Destination) => void;
  onPlanTripPrompt: (promptText: any) => void;
  onQuickGenerateItinerary: (destName: string) => void;
  onNavigateToView?: (view: string, extra?: any) => void;
  onSearchFlights?: (params: FlightSearchParams) => void;
  onOpenVisaModal?: (country?: string) => void;
  onOpenFlightModal?: (dest?: string) => void;
  onOpenQuote?: (pkg?: TourPackage) => void;
  onOpenLocationFinder?: () => void;
  onOpenVoiceModal?: (initialTranscript?: string) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  destinations,
  onSelectDestination,
  onPlanTripPrompt,
  onQuickGenerateItinerary,
  onNavigateToView,
  onSearchFlights,
  onOpenVisaModal,
  onOpenQuote,
  onOpenLocationFinder,
  onOpenVoiceModal,
}) => {
  const { showToast } = useAuth();
  const { packages, setActivePackageModal, setActiveQuotationModal } = usePackages();

  // Voice Trip Planning Modal State
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceInitialTranscript, setVoiceInitialTranscript] = useState('');

  const handleOpenVoicePlanner = (initialTranscript?: string) => {
    if (onOpenVoiceModal) {
      onOpenVoiceModal(initialTranscript);
    } else {
      setVoiceInitialTranscript(initialTranscript || '');
      setIsVoiceModalOpen(true);
    }
  };

  const handleConfirmVoicePlan = (data: StructuredVoiceTripData) => {
    showToast(`Voice trip parsed! Generating itinerary for ${data.destination}...`, 'info');
    onPlanTripPrompt({
      destination: data.destination,
      startDate: data.startDate,
      endDate: data.endDate,
      vibes: data.vibes,
      travelerCount: data.travelerCount,
      durationDays: data.durationDays,
      structuredPrompt: data.structuredPrompt,
    });
  };

  return (
    <article className="w-full min-h-screen bg-transparent flex flex-col pb-16 relative">
      <SEOHead
        title="Flights from Dhaka, Hotels &amp; Visa Help | Azraq Trips"
        description="Compare flights from Dhaka, search live hotel rates and explore holiday packages. Get visa guidance and booking support from Azraq Trips in Bangladesh."
        canonical="https://www.azraqtrips.com/"
        structuredData={getOrganizationSchema()}
      />

      {/* 01 & 02: Cinematic Hero & Quick Travel Action Area */}
      <div className="w-full pb-4 sm:pb-6">
        <HomeHero
          onSearchFlights={(params) => {
            if (onSearchFlights) {
              onSearchFlights(params);
            } else {
              window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
            }
          }}
          onNavigateToView={onNavigateToView}
          onPlanTripPrompt={onPlanTripPrompt}
          onOpenVisaModal={onOpenVisaModal}
          onOpenQuote={onOpenQuote}
          onOpenVoiceModal={handleOpenVoicePlanner}
        />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pt-2 pb-6 sm:px-6 lg:px-8">
        <PartnerQuickLinks placement="home_top" title="Travel essentials, one click away" />
      </div>

      {/* Trust Strip */}
      <div className="w-full py-5 glass-section">
        <TrustStrip />
      </div>

      {/* 03: Featured Destinations */}
      <div className="w-full py-12 sm:py-16 glass-section-subtle">
        <DestinationSection
          destinations={destinations}
          onSelectDestination={onSelectDestination}
          onQuickGenerateItinerary={onQuickGenerateItinerary}
          onSearchFlights={onSearchFlights}
          onNavigateToDestinations={() => onNavigateToView && onNavigateToView('destinations')}
        />
      </div>

      {/* 04: Travel Services */}
      <div className="w-full py-12 sm:py-16 glass-section">
        <ServiceGrid
          onNavigateToView={onNavigateToView}
          onOpenLocationFinder={onOpenLocationFinder}
          onScrollToSection={(sectionId) => {
            if (onNavigateToView) {
              onNavigateToView('discover', { scrollToSection: sectionId });
            } else {
              document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        />
      </div>

      {/* 05: Signature Holiday Packages */}
      {packages && packages.length > 0 && (
        <div className="w-full py-12 sm:py-16 glass-section-subtle">
          <FeaturedPackagesSection
            packages={packages}
            onViewDetails={(pkg) => setActivePackageModal(pkg)}
            onRequestQuote={(pkg) => {
              if (onOpenQuote) onOpenQuote(pkg);
              else setActiveQuotationModal(pkg);
            }}
            onNavigateToPackages={() => onNavigateToView && onNavigateToView('packages')}
          />
        </div>
      )}

      {/* 06: AI Trip Planner Banner */}
      <div className="w-full py-10 sm:py-14 bg-transparent">
        <VoicePlannerBanner
          onOpenVoiceModal={handleOpenVoicePlanner}
          onNavigateToPlanner={() => onNavigateToView && onNavigateToView('planner')}
        />
      </div>

      {/* 07: Visa Assistance Desk */}
      <div className="w-full py-12 sm:py-16 glass-section-subtle">
        <VisaAssistanceSection
          onOpenVisaModal={onOpenVisaModal}
          onNavigateToVisa={() => onNavigateToView && onNavigateToView('visa')}
          onNavigateToStudentVisa={() => onNavigateToView && onNavigateToView('student-visa')}
        />
      </div>

      {/* 08: Flight Discovery Workflow */}
      <div className="w-full py-12 sm:py-16 glass-section">
        <FlightWorkflowSection
          onNavigateToFlights={() => {
            window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
          }}
        />
      </div>

      {/* 09: Travel Essentials (Tours, eSIM, Transfers) */}
      <div className="w-full py-12 sm:py-16 glass-section-subtle">
        <TravelEssentialsSection />
      </div>

      {/* 09: Why Azraq */}
      <div className="w-full bg-transparent">
        <WhyAzraqSection />
      </div>

      {/* 10: Travel Stories & Editorial Content */}
      <div className="w-full py-12 sm:py-16 glass-section-subtle">
        <EditorialStoriesSection
          onSelectGuide={(slug) => {
            if (onNavigateToView) onNavigateToView('guide-detail', { slug });
          }}
          onNavigateToGuides={() => {
            if (onNavigateToView) onNavigateToView('guides');
          }}
        />
      </div>

      {/* 11: Concierge & Travel Buddies Support */}
      <div className="w-full py-12 sm:py-16 glass-section">
        <TravelBuddiesPreview
          onNavigateToBuddies={() => onNavigateToView && onNavigateToView('buddies')}
        />
      </div>

      {/* 12: Final Travel CTA */}
      <div className="w-full py-12 sm:py-16 bg-transparent">
        <FinalTravelCta
          onPlanTrip={() => {
            if (onNavigateToView) onNavigateToView('planner');
          }}
          onNavigateToPackages={() => {
            if (onNavigateToView) onNavigateToView('packages');
          }}
          onNavigateToFlights={() => {
            window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
          }}
          onNavigateToContact={() => onNavigateToView && onNavigateToView('contact')}
        />
      </div>

      {/* Voice Trip Modal */}
      {isVoiceModalOpen && (
        <Suspense fallback={null}>
          <VoiceTripModal
            isOpen={isVoiceModalOpen}
            onClose={() => setIsVoiceModalOpen(false)}
            onConfirmPlan={handleConfirmVoicePlan}
            onSearchFlights={(params) => {
              if (onSearchFlights) {
                onSearchFlights(params);
              } else {
                window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
              }
            }}
            initialTranscript={voiceInitialTranscript}
          />
        </Suspense>
      )}
    </article>
  );
};
