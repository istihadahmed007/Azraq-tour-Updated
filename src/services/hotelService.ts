/**
 * Azraq Trips - API-First Hotel & Stay Service
 * Manages hotel queries, room quote inquiries, and verified partner booking links.
 */

export interface HotelSearchParams {
  destination: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  rooms: number;
  starRating?: number;
}

export interface HotelQuoteRequest {
  customerName: string;
  email?: string;
  phone: string;
  destination: string;
  hotelName?: string;
  checkInDate: string;
  checkOutDate: string;
  roomType?: string;
  guestsCount: number;
  roomsCount?: number;
  budgetBDT?: number;
  specialRequests?: string;
}

export const hotelService = {
  // Request a hotel quote from Dhaka Concierge Desk
  async requestHotelQuote(quote: HotelQuoteRequest) {
    const res = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'hotel',
        customerName: quote.customerName,
        email: quote.email,
        phone: quote.phone,
        to: quote.destination,
        hotelName: quote.hotelName,
        departureDate: quote.checkInDate,
        returnDate: quote.checkOutDate,
        adults: quote.guestsCount,
        additionalRequirements: [
          quote.hotelName, quote.roomType, `${quote.roomsCount || 1} room(s)`,
          quote.budgetBDT && `Estimate per room per night: ৳${quote.budgetBDT}`,
          quote.specialRequests,
        ].filter(Boolean).join(' · '),
        preferredContactMethod: 'WhatsApp',
      }),
    });

    if (!res.ok) {
      throw new Error('Failed to submit hotel quote request.');
    }

    return await res.json();
  },

  // Build verified booking partner search deep link (Travelpayouts Booking.com partner handoff)
  buildHotelPartnerUrl(destination: string, checkIn?: string, checkOut?: string, guests = 2, rooms = 1): string {
    const query = encodeURIComponent(destination);
    const bookingUrl = `https://www.booking.com/searchresults.html?ss=${query}&checkin=${checkIn || ''}&checkout=${checkOut || ''}&group_adults=${guests}&no_rooms=${rooms}&selected_currency=BDT`;
    // Travelpayouts Booking.com campaign (p=4115) with official Azraq marker 765415 and TRS 565363
    return `https://tp.media/r?marker=765415&trs=565363&p=4115&u=${encodeURIComponent(bookingUrl)}`;
  },
};
