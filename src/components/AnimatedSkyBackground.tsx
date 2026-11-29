import React from 'react';

/**
 * Curated Liquid Glass Atmospheric Destination Backdrop.
 * Renders real coastal destination photography softly diffused beneath
 * luminous frosted-glass panels so scrolling cards refract ocean, horizon,
 * and warm daylight tones while keeping `#071A33` typography high-contrast.
 */
export const AnimatedSkyBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 select-none overflow-hidden bg-[#E7F1F8]"
    >
      {/* Curated Travel Coastline Photography */}
      <img
        src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=75"
        alt=""
        referrerPolicy="no-referrer"
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover object-center opacity-75 scale-[1.02]"
      />

      {/* Luminous Daylight Veil & Subtle Specular Azraq Horizon Tint */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(232, 243, 250, 0.36) 0%, rgba(240, 247, 252, 0.50) 45%, rgba(230, 242, 250, 0.55) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 84% 12%, rgba(23, 190, 187, 0.14) 0%, rgba(23, 190, 187, 0) 44%), radial-gradient(circle at 14% 78%, rgba(8, 103, 136, 0.10) 0%, rgba(8, 103, 136, 0) 48%)',
        }}
      />
    </div>
  );
};
