import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ChordService {
  currentMode = signal<'SIMPLE' | 'ADVANCED'>('SIMPLE');

  constructor() {}

  simplify(chordName: string): string {
    if (this.currentMode() === 'SIMPLE') {
      // 1. Remove bass notes (e.g., F#/A# -> F#)
      let simplified = chordName.split('/')[0];

      // 2. Identify Root and Quality (Major/Minor)
      // Regex explanation:
      // ^([A-G][#b]?) -> Group 1: Root (A-G, optionally followed by # or b)
      // (m)? -> Group 2: Minor indicator (optional)
      // We ignore the rest (7, 9, 13, M, etc.)
      const match = simplified.match(/^([A-G][#b]?)(m)?/);

      if (match) {
        return match[1] + (match[2] || '');
      }

      // Fallback if it doesn't match standard chord notation
      return simplified;
    }

    return chordName;
  }
}
