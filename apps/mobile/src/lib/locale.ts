/**
 * Locale helpers for LocalizedText
 */

import { pickLocalized, type LocalizedText } from '@drivetn/types';

export function labelFr(text: LocalizedText): string {
  return pickLocalized(text, 'fr');
}
