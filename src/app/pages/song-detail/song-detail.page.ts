import { Component, OnInit, OnDestroy, signal, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController } from '@ionic/angular';
import { ViolaFretboardComponent } from '../../components/viola-fretboard/viola-fretboard.component';
import { ChordService } from '../../services/chord.service';
import { WakeLockService } from '../../services/wake-lock.service';
import { Song } from '../../models/song.model';
import { ChordModel, FingerPosition } from '../../models/chord.model';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-song-detail',
  standalone: true,
  imports: [CommonModule, IonicModule, ViolaFretboardComponent],
  templateUrl: './song-detail.page.html',
  styleUrls: ['./song-detail.page.scss'],
  encapsulation: ViewEncapsulation.None // To style the injected HTML
})
export class SongDetailPage implements OnInit, OnDestroy {
  song = signal<Song>({
    id: '1',
    title: 'Rancho Fundo',
    artist: 'Chitãozinho & Xororó',
    lyrics: `No [E]rancho fundo, bem pra [B7]lá do fim do mundo
Onde a [E]dor e a saudade contam [A]coisas da ci[E]dade`
  });

  currentChord = signal<ChordModel | null>(null);
  formattedLyrics = signal<SafeHtml>('');

  private chordService = inject(ChordService);
  private wakeLockService = inject(WakeLockService);
  private sanitizer = inject(DomSanitizer);
  private modalCtrl = inject(ModalController);

  ngOnInit() {
    this.wakeLockService.requestWakeLock();
    this.parseLyrics();

    // Set initial chord (e.g., first one found) or null
    // Ideally we might want to find the first chord.
  }

  ngOnDestroy() {
    this.wakeLockService.releaseWakeLock();
  }

  parseLyrics() {
    const raw = this.song().lyrics;
    // Regex to find chords in brackets: [Chord]
    // We replace it with a button.
    // Note: We need to pass the chord name to the click handler.
    // Since we are injecting HTML, we can't easily use (click) binding.
    // We'll use onclick="window.handleChordClick('ChordName')" and expose a global function
    // OR we can use event delegation on the container.
    // Using event delegation is cleaner in Angular.

    const replaced = raw.replace(/\[(.*?)\]/g, (match, chordName) => {
      const simplified = this.chordService.simplify(chordName);
      // We store the original or simplified name in a data attribute
      return `<ion-button fill="clear" class="chord-chip" data-chord="${simplified}">${simplified}</ion-button>`;
    });

    // Preserve newlines
    const withBreaks = replaced.replace(/\n/g, '<br>');

    this.formattedLyrics.set(this.sanitizer.bypassSecurityTrustHtml(withBreaks));
  }

  // Handle clicks on the lyrics container
  handleLyricsClick(event: Event) {
    const target = event.target as HTMLElement;
    // Check if clicked element is our chord button (or inside it)
    const button = target.closest('.chord-chip');
    if (button) {
      const chordName = button.getAttribute('data-chord');
      if (chordName) {
        this.selectChord(chordName);
      }
    }
  }

  async selectChord(chordName: string) {
    // Generate a dummy ChordModel for now based on name
    // In a real app, we would look up the chord in a database.
    const chord: ChordModel = {
      name: chordName,
      positions: this.getMockPositions(chordName)
    };

    this.currentChord.set(chord);

    // If Mobile (check width or platform), open modal/popover.
    // For simplicity, let's check window width or use Ionic Platform.
    const isMobile = window.innerWidth < 768; // Simple check

    if (isMobile) {
      const modal = await this.modalCtrl.create({
        component: ViolaFretboardComponent,
        componentProps: {
           chord: chord
        },
        cssClass: 'chord-modal',
        // In standalone components used as modals, we might need to wrap or handle inputs differently
        // if the component expects signals as inputs.
        // Ionic Modal componentProps injects into @Input().
        // Angular Signal Inputs (input()) support this in newer versions?
        // If not, we might need a wrapper or the component needs to support standard @Input too.
        // Wait, input() IS compatible with standard binding, but componentProps sets properties directly on the instance.
        // Signal inputs are read-only signals. You can't set them directly like `instance.chord = ...`.
        // You usually need to provide data via the template or dependency injection if using modal controller.

        // ISSUE: Component uses `input.required<...>()`.
        // Ionic `componentProps` might not work directly with Signal Inputs yet if it tries to assign directly.
        // A workaround is to create a wrapper component for the modal that uses standard @Input and passes it to the signal input.
        // OR, just use the component in the template with a boolean flag for modal?
        // The prompt says "Ao clicar... deve abrir um Popover ou Modal".
        // Let's implement a "Modal Wrapper" inline or just show it conditionally in the template for mobile?
        // But the requirements say "Mobile: Fretboard aparece APENAS no modal".
        // "Desktop: Fixo na direita".

        // Better approach for this task:
        // Use a boolean flag `isModalOpen` and render the component inside an `ion-modal` in the template.
        // This avoids manual ModalController instantiation issues with Signal Inputs.
      });
      // Changing strategy to template-based modal to allow easy binding to signals.
      this.isModalOpen.set(true);
    }
  }

  isModalOpen = signal(false);

  closeModal() {
    this.isModalOpen.set(false);
  }

  // Mock data generator for visualization
  getMockPositions(chordName: string): FingerPosition[] {
    // Return some dummy positions so we can see dots
    if (chordName.startsWith('E')) {
      return [
        { stringIndex: 1, fret: 0 },
        { stringIndex: 2, fret: 0 },
        { stringIndex: 3, fret: 1, finger: 1 },
        { stringIndex: 4, fret: 2, finger: 3 },
        { stringIndex: 5, fret: 2, finger: 2 },
      ];
    }
    // Random fallback
    return [
       { stringIndex: 1, fret: 2, finger: 1 },
       { stringIndex: 2, fret: 3, finger: 2 },
       { stringIndex: 3, fret: 4, finger: 3 },
       { stringIndex: 4, fret: 0 },
       { stringIndex: 5, fret: 0 }
    ];
  }
}
