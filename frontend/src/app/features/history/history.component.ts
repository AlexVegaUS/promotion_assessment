import { Component, inject, OnInit } from '@angular/core';
import { RaffleFacade } from '../raffle/facade/raffle.facade';
@Component({
  selector: 'app-history',
  standalone: true,
  templateUrl: './history.component.html',
  styleUrl: './history.component.scss',
})
export class HistoryComponent implements OnInit {
  facade = inject(RaffleFacade);
  expandedId: string | null = null;

  ngOnInit() {
    this.facade.loadHistory();
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  toggleSession(id: string) {
    this.expandedId = this.expandedId === id ? null : id;
  }
}
