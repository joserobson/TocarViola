import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChordModel, FingerPosition } from '../../models/chord.model';
import { TuningEnum } from '../../models/tuning.enum';

@Component({
  selector: 'app-viola-fretboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './viola-fretboard.component.html',
  styleUrls: ['./viola-fretboard.component.scss']
})
export class ViolaFretboardComponent {
  chord = input.required<ChordModel | null>();
  tuning = input<TuningEnum>(TuningEnum.CEBOLAO_MI);

  // Configuration for SVG
  numStrings = 5;
  numFrets = 5;
  width = 300;
  height = 150;
  padding = 30; // Padding for nut labels etc

  // Computed properties for rendering
  stringYPositions = computed(() => {
    const spacing = (this.height - 2 * this.padding) / (this.numStrings - 1);
    return Array.from({ length: this.numStrings }, (_, i) => this.padding + i * spacing);
  });

  fretXPositions = computed(() => {
    // Start after some left padding for the Nut
    const startX = this.padding + 20;
    const spacing = (this.width - startX - this.padding) / this.numFrets;
    return Array.from({ length: this.numFrets + 1 }, (_, i) => startX + i * spacing);
  });

  // Helper to get string Y by index (1-based input, map to 0-based array)
  getStringY(stringIndex: number): number {
    // stringIndex 1 is top? Or bottom?
    // Usually 1 is high pitch (bottom in diagram?) or top?
    // In Tabs, top line is high E (string 1).
    // In Chord diagrams (vertical), rightmost is high E.
    // Let's assume standard TAB notation: Top line = String 1 (High).
    // But the interface says stringIndex. Let's map 1->0, 2->1...
    // Adjust if necessary.
    if (stringIndex < 1 || stringIndex > 5) return 0;
    return this.stringYPositions()[stringIndex - 1];
  }

  // Helper to get Fret X
  getFretX(fretNumber: number): number {
    // Fret 0 is "open" (handled separately usually) or the Nut line.
    // Fret 1 is the space between Nut and Fret 1 line.
    // We render the dot in the middle of the fret space.
    if (fretNumber <= 0) return this.fretXPositions()[0] - 15; // Left of Nut

    const start = this.fretXPositions()[fretNumber - 1];
    const end = this.fretXPositions()[fretNumber];
    return (start + end) / 2;
  }

  getNutX(): number {
    return this.fretXPositions()[0];
  }

  // Identify markers
  getFingerPositions = computed(() => {
    return this.chord()?.positions || [];
  });

  getMutedStrings = computed(() => {
    return this.chord()?.mutedStrings || [];
  });

  // Determine if a string is open (no finger position but not muted)
  // Actually, usually if it's not in positions and not in muted, it's open.
  // Or explicitly position with fret 0.
  getOpenStrings = computed(() => {
    const c = this.chord();
    if (!c) return [];
    const positions = c.positions;
    const muted = c.mutedStrings || [];

    // Find strings that have explicit fret 0
    const explicitOpen = positions.filter(p => p.fret === 0).map(p => p.stringIndex);

    // Find strings that are NOT in positions AND NOT in muted?
    // Ideally the ChordModel should be explicit.
    // Let's rely on explicit fret 0 for now, or implicit if we assume standard behavior.
    // "Diferencial: Se for uma corda solta, desenhe um círculo vazio no topo (nut)."
    return explicitOpen;
  });

  getDots = computed(() => {
     // Return array of { x, y, label? }
     return this.getFingerPositions()
       .filter(p => p.fret > 0)
       .map(p => ({
         cx: this.getFretX(p.fret),
         cy: this.getStringY(p.stringIndex),
         finger: p.finger
       }));
  });

  getOpenCircles = computed(() => {
    // Strings with fret 0
    return this.getFingerPositions()
      .filter(p => p.fret === 0)
      .map(p => ({
         cx: this.getFretX(0), // "Left of nut" or on the nut line? Prompt says "topo (nut)"
         cy: this.getStringY(p.stringIndex)
      }));
  });

  getMutedXs = computed(() => {
    return this.getMutedStrings().map(stringIndex => ({
      x: this.getFretX(0),
      y: this.getStringY(stringIndex)
    }));
  });

}
