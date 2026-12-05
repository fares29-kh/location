/**
 * Holds the offer selected from search for detail / booking screens.
 * API has no GET /offers/:id — we keep the last selected offer in memory.
 */

import type { Offer } from '@drivetn/types';
import { create } from 'zustand';

interface OfferState {
  selected: Offer | null;
  setSelected: (offer: Offer | null) => void;
}

export const useOfferStore = create<OfferState>((set) => ({
  selected: null,
  setSelected: (offer) => {
    set({ selected: offer });
  },
}));
