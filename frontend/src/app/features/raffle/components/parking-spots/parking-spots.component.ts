import { Component, inject, OnInit } from '@angular/core';
import { ConfirmModalComponent } from '../../../../shared/components/modals/confirm-modal/confirm-modal.component';
import { ParkingSpot, RaffleFacade } from '../../facade/raffle.facade';

@Component({
  selector: 'app-parking-spots',
  standalone: true,
  imports: [ConfirmModalComponent],
  templateUrl: './parking-spots.component.html',
  styleUrl: './parking-spots.component.scss',
})
export class ParkingSpotsComponent implements OnInit {
  facade = inject(RaffleFacade);
  showForm = false;
  formLabel = '';
  editingId: string | null = null;
  showDeleteConfirm = false;
  deletingSpot: ParkingSpot | null = null;

  ngOnInit() {
    this.facade.loadParkingSpots();
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (this.editingId) {
      await this.facade.updateParkingSpot(this.editingId, { label: this.formLabel });
    } else {
      await this.facade.createParkingSpot(this.formLabel);
    }
    this.resetForm();
  }

  startEdit(spot: ParkingSpot) {
    this.editingId = spot.id;
    this.formLabel = spot.label;
    this.showForm = true;
  }

  resetForm() {
    this.showForm = false;
    this.editingId = null;
    this.formLabel = '';
  }

  confirmDelete(spot: ParkingSpot) {
    this.deletingSpot = spot;
    this.showDeleteConfirm = true;
  }

  async onDeleteConfirm() {
    if (this.deletingSpot) await this.facade.deleteParkingSpot(this.deletingSpot.id);
    this.showDeleteConfirm = false;
    this.deletingSpot = null;
  }
}
