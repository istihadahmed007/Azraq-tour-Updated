import { describe, expect, it } from 'vitest';
import { buildRealisticTripBudget, estimateRecommendedBudgetBDT } from '../utils/tripBudget';
import {
  buildRealisticFallbackItinerary,
  buildSmartConciergeReply,
  buildVoiceConciergeTurn,
  parseVoiceTripSmart,
} from '../../server/itineraryKnowledgeBase';

describe('AI Trip Planner, Budget Math, Unique Imagery & Bilingual Voice Regression Suite', () => {
  it('scales realistic BDT budgets by destination, duration, travelers, and tier', () => {
    const coxs3d = estimateRecommendedBudgetBDT("Cox's Bazar, Bangladesh", 3, 2, 'economy');
    const dubai5d = estimateRecommendedBudgetBDT('Dubai, UAE', 5, 2, 'economy');
    const dubai5d4pax = estimateRecommendedBudgetBDT('Dubai, UAE', 5, 4, 'economy');
    const dubai5dLuxury = estimateRecommendedBudgetBDT('Dubai, UAE', 5, 2, 'luxury');

    expect(coxs3d).toBeLessThan(dubai5d);
    expect(dubai5d4pax).toBeGreaterThan(dubai5d);
    expect(dubai5dLuxury).toBeGreaterThan(dubai5d);
  });

  it('reconciles custom target budget so sum of items equals totalBudget exactly', () => {
    const { budget } = buildRealisticTripBudget({
      destination: 'Bali, Indonesia',
      durationDays: 5,
      travelerCount: 3,
      tier: 'moderate',
      targetBudgetBDT: 215000,
    });

    const itemSum = budget.items.reduce((sum, item) => sum + item.estimatedCost, 0);
    expect(budget.totalBudget).toBe(215000);
    expect(itemSum).toBe(215000);
  });

  it('builds unique, non-repetitive daily spots with distinct photos and map coordinates across destinations', () => {
    for (const dest of ['Dubai, UAE', 'Bali, Indonesia', 'Singapore', "Cox's Bazar, Bangladesh", 'Sylhet, Bangladesh']) {
      const plan = buildRealisticFallbackItinerary({
        destination: dest,
        startDate: '2027-03-01',
        endDate: '2027-03-04',
        travelerCount: 2,
        budgetTier: 'economy',
      });

      expect(plan.days).toHaveLength(4);
      const allSpots = plan.days.flatMap((d) => d.spots);
      expect(allSpots.length).toBeGreaterThanOrEqual(8);

      // Zero repetitive "Free time" boilerplate
      expect(allSpots.every((s) => !/^Free time/i.test(s.name))).toBe(true);

      // Every spot has real coordinates for the Interactive Map
      expect(allSpots.every((s) => typeof s.lat === 'number' && typeof s.lng === 'number')).toBe(true);

      // Spot images are distinct (no single recycled image everywhere)
      const uniqueImages = new Set(allSpots.map((s) => s.imageUrl));
      expect(uniqueImages.size).toBeGreaterThanOrEqual(Math.min(5, allSpots.length));
    }
  });

  it('parses bilingual English and Bangla voice/text requests accurately', () => {
    const bn = parseVoiceTripSmart('৫ দিনের দুবাই ট্রিপ ৩ জন মানুষের জন্য ২ লাখ টাকা বাজেট');
    expect(bn.destination).toContain('Dubai');
    expect(bn.durationDays).toBe(5);
    expect(bn.travelerCount).toBe(3);
    expect(bn.targetBudget).toBe(200000);

    const enFlight = parseVoiceTripSmart('One-way flight from Dhaka to Singapore for 2 adults in Business class');
    expect(enFlight.isFlightIntent).toBe(true);
    expect(enFlight.flightParams.destinationCode).toBe('SIN');
    expect(enFlight.flightParams.tripType).toBe('oneway');
    expect(enFlight.flightParams.cabinClass).toBe('Business');
  });

  it('returns destination-specific bilingual concierge replies with actionable next steps', () => {
    const banglaReply = buildSmartConciergeReply('ব্যাংকক যেতে কত খরচ হবে?');
    expect(banglaReply.response).toContain('Bangkok');
    expect(banglaReply.response).toContain('৳');
    expect(banglaReply.suggestedAction?.destination).toContain('Bangkok');

    const englishReply = buildSmartConciergeReply('What are the visa rules for Maldives?');
    expect(englishReply.response).toContain('Maldives');
    expect(englishReply.response).toMatch(/Visa on Arrival|FREE/i);
  });

  it('produces short, markdown-free natural spoken replies for the dynamic AI voice card', () => {
    const enTurn = buildVoiceConciergeTurn('5-day Dubai trip for 2 people', 'en-US');
    expect(enTurn.replyText).not.toMatch(/[*•#]/);
    expect(enTurn.replyText).toContain('Dubai');
    expect(enTurn.action?.type).toBe('plan');

    const bnTurn = buildVoiceConciergeTurn('ঢাকা থেকে ব্যাংকক ফ্লাইট দেখান', 'bn-BD');
    expect(bnTurn.replyText).not.toMatch(/[*•#]/);
    expect(bnTurn.action?.type).toBe('flight');

    // Exact domestic Bangla route: Dhaka -> Rajshahi
    const rajshahi = buildVoiceConciergeTurn('ঢাকা থেকে রাজশাহীর ফ্লাইট দেখাও', 'bn-BD');
    expect(rajshahi.replyText).toContain('রাজশাহী');
    expect(rajshahi.replyText).toContain('RJH');
    expect(rajshahi.replyText).not.toContain('ব্যাংকক');
    expect(rajshahi.action?.type).toBe('flight');
    expect(rajshahi.parsed?.flightParams.originCode).toBe('DAC');
    expect(rajshahi.parsed?.flightParams.destinationCode).toBe('RJH');

    // Reverse domestic Bangla route: Rajshahi -> Dhaka one-way
    const reverse = buildVoiceConciergeTurn('রাজশাহী থেকে ঢাকা ওয়ান ওয়ে টিকিট', 'bn-BD');
    expect(reverse.parsed?.flightParams.originCode).toBe('RJH');
    expect(reverse.parsed?.flightParams.destinationCode).toBe('DAC');
    expect(reverse.parsed?.flightParams.tripType).toBe('oneway');

    // Regional departure route: Chattogram -> Dubai
    const cgpDubai = buildVoiceConciergeTurn('Chittagong to Dubai flight', 'en-US');
    expect(cgpDubai.parsed?.flightParams.originCode).toBe('CGP');
    expect(cgpDubai.parsed?.flightParams.destinationCode).toBe('DXB');
  });
});
