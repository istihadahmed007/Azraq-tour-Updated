import React from 'react';
import { AZRAQ_AGENCY_CONFIG } from '../data/agencyConfig';

const message = 'Hello Azraq! I would like to inquire about tour packages, flights, or visa assistance.';

export function WhatsAppLink({ mobile = false }: { mobile?: boolean }) {
  return (
    <a
      href={`https://wa.me/${AZRAQ_AGENCY_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact Azraq on WhatsApp"
      title="Contact Azraq on WhatsApp"
      className={`items-center justify-center rounded-xl min-w-[44px] min-h-[44px] text-[#0F766E] hover:bg-teal-50 ${mobile ? 'flex flex-1 flex-col gap-1' : 'hidden md:flex'}`}
    >
      <svg
        className="w-5 h-5 fill-current"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.699c.99.54 1.777.818 2.796.818 3.182 0 5.768-2.587 5.768-5.767.001-3.182-2.586-5.765-5.768-5.765zm0-2c4.28 0 7.768 3.488 7.768 7.766 0 4.279-3.488 7.768-7.768 7.768-1.282 0-2.483-.314-3.541-.869l-4.49 1.178 1.2-4.382c-.663-1.127-1.045-2.434-1.045-3.695 0-4.278 3.488-7.766 7.768-7.766zm4.17 10.976c-.227.639-1.129 1.173-1.57 1.218-.44.045-.968.106-3.125-.769-2.158-.876-3.524-3.08-3.633-3.224-.108-.143-.865-1.15-.865-2.193 0-1.044.544-1.558.74-1.772.196-.214.428-.268.571-.268.143 0 .286.002.411.008.132.006.31.05.474.444.173.414.59 1.44.641 1.546.052.106.086.23.018.367-.068.136-.102.222-.204.341-.102.12-.214.268-.306.36-.102.102-.209.213-.09.418.118.204.526.867 1.129 1.405.776.691 1.429.905 1.633 1.008.204.102.34.153.39.238.051.085.051.493-.176 1.132z" />
      </svg>

      {mobile && <span className="text-[10px] font-semibold">Chat</span>}
    </a>
  );
}
