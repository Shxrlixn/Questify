import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { QrCodeComponent } from './qr/qr-code/qr-code';

type Adventure = {
  id: number;
  title: string;
  category: string;
  location: string;
  clues: number;
  duration: string;
  color: string;
  icon: string;
  description: string;
};

type AdventureApiResponse = {
  id: number;
  title: string;
  description: string;
  location: string | null;
  reward: string | null;
  status: string;
  clueCount: number;
};

type Clue = {
  id: number;
  question: string;
  order: number;
};

type PlayerResponse = {
  id: number;
  displayName: string;
};

type AnswerResponse = {
  correct: boolean;
  message: string;
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, QrCodeComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly apiUrl = 'https://questify-production-4741bb9e.up.railway.app';

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  searchTerm = '';
  activeCategory = 'All';

  selectedAdventure: Adventure | null = null;
  currentClue: Clue | null = null;

  answer = '';
  feedback = '';

  clueLoading = false;
  completed = false;
  showQrPopup = false;

  players: PlayerResponse[] = [];
  selectedPlayerId: number | null = null;
  newPlayerName = '';
  playerId: number | null = null;

  private clues: Clue[] = [];
  currentClueIndex = 0;

  categories = ['All', 'Cafes', 'Culture', 'Outdoors'];
  adventures: Adventure[] = [];

  get selectedHuntUrl(): string {
    if (!this.selectedAdventure) return '';

    return `${window.location.origin}/?adventure=${this.selectedAdventure.id}`;
  }

  ngOnInit(): void {
    this.loadAdventures();
  }

  get filteredAdventures(): Adventure[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.adventures.filter((adventure) => {
      const matchesCategory =
        this.activeCategory === 'All' ||
        adventure.category === this.activeCategory;

      const matchesSearch =
        adventure.title.toLowerCase().includes(search) ||
        adventure.location.toLowerCase().includes(search) ||
        adventure.description.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }

  loadAdventures(): void {
    this.http
      .get<AdventureApiResponse[]>(`${this.apiUrl}/adventures`)
      .subscribe({
        next: (data) => {
          this.adventures = data.map((adventure) => ({
            id: adventure.id,
            title: adventure.title,
            description: adventure.description,
            location: adventure.location ?? 'Location to be announced',
            category: 'Cafes',
            clues: adventure.clueCount,
            duration: 'Explore',
            color: 'peach',
            icon: '🗺️',
          }));

          // If the page was opened from a QR code, open that adventure.
          const adventureParam = new URLSearchParams(
            window.location.search,
          ).get('adventure');

          const adventureId = adventureParam ? Number(adventureParam) : NaN;

          if (Number.isInteger(adventureId) && adventureId > 0) {
            const adventureFromQr = this.adventures.find(
              (adventure) => adventure.id === adventureId,
            );

            if (adventureFromQr) {
              this.startAdventure(adventureFromQr);
            } else {
              this.feedback = 'That adventure could not be found.';
            }
          }

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Could not load adventures:', error);
          this.feedback =
            'Could not load adventures. Please refresh and try again.';
          this.cdr.detectChanges();
        },
      });
  }

  startAdventure(adventure: Adventure): void {
    this.selectedAdventure = adventure;
    this.showQrPopup = false;

    this.answer = '';
    this.feedback = '';
    this.currentClue = null;
    this.clues = [];
    this.currentClueIndex = 0;

    this.playerId = null;
    this.selectedPlayerId = null;
    this.newPlayerName = '';
    this.players = [];

    this.completed = false;
    this.clueLoading = true;

    this.http
      .get<{ clues?: Clue[] }>(
        `${this.apiUrl}/adventures/${adventure.id}/play`,
      )
      .subscribe({
        next: (data) => {
          this.clues = [...(data.clues ?? [])].sort(
            (a, b) => a.order - b.order,
          );

          if (this.clues.length === 0) {
            this.clueLoading = false;
            this.feedback = 'This adventure does not have any clues yet.';
            this.cdr.detectChanges();
            return;
          }

          this.currentClueIndex = 0;
          this.currentClue = this.clues[0];
          this.clueLoading = false;

          this.loadPlayers();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Could not load adventure clues:', error);
          this.clueLoading = false;
          this.feedback = 'Could not load this adventure. Please try again.';
          this.cdr.detectChanges();
        },
      });
  }

  private loadPlayers(): void {
    this.http
      .get<PlayerResponse[]>(`${this.apiUrl}/adventures/players`)
      .subscribe({
        next: (players) => {
          this.players = [...(players ?? [])].sort((a, b) =>
            a.displayName.localeCompare(b.displayName),
          );
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Could not load players:', error);
          this.feedback = 'Could not load players. You can try again.';
          this.cdr.detectChanges();
        },
      });
  }

  selectExistingPlayer(): void {
    if (this.selectedPlayerId === null) {
      this.feedback = 'Please select a player.';
      return;
    }

    this.playerId = this.selectedPlayerId;
    this.answer = '';
    this.feedback = '';
    this.cdr.detectChanges();
  }

  createNewPlayer(): void {
    if (this.clueLoading) return;

    const displayName = this.newPlayerName.trim();

    if (!displayName) {
      this.feedback = 'Enter a display name.';
      return;
    }

    this.clueLoading = true;
    this.feedback = '';

    this.http
      .post<PlayerResponse>(`${this.apiUrl}/adventures/players`, {
        displayName,
      })
      .subscribe({
        next: (player) => {
          this.players = [...this.players, player].sort((a, b) =>
            a.displayName.localeCompare(b.displayName),
          );

          this.playerId = player.id;
          this.selectedPlayerId = player.id;
          this.newPlayerName = '';
          this.answer = '';
          this.feedback = '';
          this.clueLoading = false;

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Could not create player:', error);

          this.clueLoading = false;
          this.feedback =
            error?.status === 409
              ? 'That name already exists. Select that player or choose another name.'
              : error?.error?.message ||
                'Could not create player. Please try again.';

          this.cdr.detectChanges();
        },
      });
  }

  checkAnswer(): void {
    if (this.clueLoading || this.completed) return;

    const submittedAnswer = this.answer.trim();

    if (!submittedAnswer) {
      this.feedback = 'Enter an answer to keep going.';
      return;
    }

    if (
      !this.selectedAdventure ||
      !this.currentClue ||
      this.playerId === null
    ) {
      this.feedback = 'Please select a player before continuing.';
      return;
    }

    const adventureId = this.selectedAdventure.id;
    const clueId = this.currentClue.id;
    const playerId = this.playerId;

    this.clueLoading = true;
    this.feedback = '';

    this.http
      .post<AnswerResponse>(
        `${this.apiUrl}/adventures/${adventureId}/clues/${clueId}/answer`,
        {
          answer: submittedAnswer,
          playerId,
        },
      )
      .subscribe({
        next: (result) => {
          console.log('Answer API response:', result);

          this.clueLoading = false;

          if (result?.correct !== true) {
            this.feedback =
              result?.message || 'That answer is incorrect. Try again.';
            this.cdr.detectChanges();
            return;
          }

          this.answer = '';
          this.currentClueIndex++;

          if (this.currentClueIndex < this.clues.length) {
            this.currentClue = this.clues[this.currentClueIndex];
            this.feedback = result.message || 'Correct! Next clue unlocked.';
          } else {
            this.currentClue = null;
            this.completed = true;
            this.feedback = 'Adventure completed! You solved all the clues.';
          }

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Could not check answer:', error);

          this.clueLoading = false;
          this.feedback =
            error?.error?.message ||
            'Could not check your answer. Please try again.';

          this.cdr.detectChanges();
        },
      });
  }

  closeQrPopup(): void {
    this.showQrPopup = false;
  }

  closeAdventure(): void {
    this.showQrPopup = false;
    this.selectedAdventure = null;
    this.currentClue = null;
    this.clues = [];
    this.currentClueIndex = 0;

    this.answer = '';
    this.feedback = '';

    this.playerId = null;
    this.selectedPlayerId = null;
    this.newPlayerName = '';
    this.players = [];

    this.clueLoading = false;
    this.completed = false;

    this.cdr.detectChanges();
  }
}