import { Component, inject } from '@angular/core';
import { ConfirmModalComponent } from '../../shared/components/modals/confirm-modal/confirm-modal.component';
import { RaffleFacade } from './facade/raffle.facade';
import { ResidentFacade } from '../residents/facade/resident.facade';

@Component({
  selector: 'app-raffle',
  standalone: true,
  imports: [ConfirmModalComponent],
  templateUrl: './raffle.component.html',
  styleUrl: './raffle.component.scss',
})
export class RaffleComponent {
  raffleFacade = inject(RaffleFacade);
  residentFacade = inject(ResidentFacade);
  showConfirm = false;

  constructor() {
    this.raffleFacade.loadParkingSpots();
    this.residentFacade.loadResidents(1, 1);
  }

  async onRunRaffle() {
    this.showConfirm = false;
    await this.raffleFacade.runRaffle();
  }
}
