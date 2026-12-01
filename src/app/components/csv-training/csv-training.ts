import { Component, inject } from '@angular/core';
import { ContactAssistantService } from '../../services/contact-assistant.service';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-csv-training',
  standalone: true,
  imports: [ButtonModule, CardModule, TagModule],
  templateUrl: './csv-training.html',
  styleUrl: './csv-training.css',
})
export class CsvTraining {
  private readonly contactAssistant = inject(ContactAssistantService);

  openChat(topic: string): void {
    this.contactAssistant.open(topic);
  }
}
