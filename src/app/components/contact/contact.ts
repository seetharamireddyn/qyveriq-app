import { Component, inject } from '@angular/core';
import { ContactAssistantService } from '../../services/contact-assistant.service';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ButtonModule, CardModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private readonly contactAssistant = inject(ContactAssistantService);

  openChat(): void {
    this.contactAssistant.open();
  }
}
