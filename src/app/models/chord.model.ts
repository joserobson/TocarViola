export interface FingerPosition {
  stringIndex: number; // 0 (bottom/thin) to 4 (top/thick) or 1-5. Let's assume 1-5 where 5 is the top pair (thickest) usually?
  // Viola Caipira strings: 1 (highest/thinnest) to 5 (lowest/thickest).
  fret: number; // 0 = open, > 0 = fret number
  finger?: number; // 1=Index, 2=Middle, 3=Ring, 4=Pinky
}

export interface ChordModel {
  name: string;
  positions: FingerPosition[];
  mutedStrings?: number[]; // indices of strings that should be muted
  barres?: { fret: number, fromString: number, toString: number }[];
}
