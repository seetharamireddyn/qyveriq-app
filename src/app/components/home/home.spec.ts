import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Home } from './home';
import { EventItem, EventsService } from '../../services/event.service';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        {
          provide: EventsService,
          useValue: { getUpcomingEvents: () => Promise.resolve([]) }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('hides the homepage events section when there are no upcoming events', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.home-events')).toBeNull();
  });

  it('renders the event slide when upcoming events load', async () => {
    const event: EventItem = {
      id: 'upcoming',
      title: 'Upcoming Workshop',
      category: 'Workshop',
      description: 'A practical workshop.',
      event_date: '2026-12-10',
      mode: 'online',
      status: 'upcoming',
      is_published: true
    };
    const eventsService = TestBed.inject(EventsService);
    spyOn(eventsService, 'getUpcomingEvents').and.resolveTo([event]);

    await component.loadUpcomingEvents();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.home-event-slide')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Upcoming Workshop');
  });

  it('cycles through the event slideshow in both directions', () => {
    const event = (id: string): EventItem => ({
      id,
      title: id,
      category: 'Workshop',
      description: '',
      event_date: '2026-12-01',
      mode: 'online',
      status: 'upcoming',
      is_published: true
    });
    component.upcomingEvents = [event('first'), event('second')];

    component.nextEvent();
    expect(component.currentEventIndex()).toBe(1);

    component.nextEvent();
    expect(component.currentEventIndex()).toBe(0);

    component.previousEvent();
    expect(component.currentEventIndex()).toBe(1);
  });
});
