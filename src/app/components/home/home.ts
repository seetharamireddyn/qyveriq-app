import { ChangeDetectorRef, Component, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { ContactAssistantService } from '../../services/contact-assistant.service';
import { EventItem, EventsService } from '../../services/event.service';
import { appConfig } from '../../app-config';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ButtonModule, ChipModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly homeEventsSlideshowEnabled = appConfig.homeEventsSlideshowEnabled;
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly contactAssistant = inject(ContactAssistantService);
  private readonly eventsService = inject(EventsService);

  upcomingEvents: EventItem[] = [];
  currentEventIndex = signal(0);
  eventsLoading: boolean = this.homeEventsSlideshowEnabled;
  eventsLoadError = false;
  autoRotationPaused = signal(false);

  constructor() {
    if (!this.homeEventsSlideshowEnabled) {
      return;
    }

    interval(6000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (!this.autoRotationPaused()) {
          this.nextEvent();
        }
      });

    void this.loadUpcomingEvents();
  }

  openContactAssistant(): void {
    this.contactAssistant.open();
  }

  navigateToServices(): void {
    void this.router.navigate(['/services']);
  }

  navigateToEvents(): void {
    void this.router.navigate(['/events']);
  }

  nextEvent(): void {
    if (this.upcomingEvents.length > 1) {
      this.currentEventIndex.update((index) => (index + 1) % this.upcomingEvents.length);
    }
  }

  previousEvent(): void {
    if (this.upcomingEvents.length > 1) {
      this.currentEventIndex.update(
        (index) => (index - 1 + this.upcomingEvents.length) % this.upcomingEvents.length
      );
    }
  }

  selectEvent(index: number): void {
    if (index >= 0 && index < this.upcomingEvents.length) {
      this.currentEventIndex.set(index);
    }
  }

  toggleAutoRotation(): void {
    this.autoRotationPaused.update((paused) => !paused);
  }

  async loadUpcomingEvents(): Promise<void> {
    if (!this.homeEventsSlideshowEnabled) {
      return;
    }

    this.eventsLoading = this.upcomingEvents.length === 0;
    this.eventsLoadError = false;

    try {
      const events = await this.eventsService.getUpcomingEvents();
      this.upcomingEvents = events;
      this.currentEventIndex.set(0);
    } catch (error) {
      console.error('Failed to load homepage events:', error);
      this.eventsLoadError = true;
    } finally {
      this.eventsLoading = false;
      this.cdr.markForCheck();
    }
  }
}
