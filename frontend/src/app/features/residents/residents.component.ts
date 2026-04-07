import { Component, inject, OnInit } from '@angular/core';
import { ConfirmModalComponent } from '../../shared/components/modals/confirm-modal/confirm-modal.component';
import { Resident, ResidentFacade } from './facade/resident.facade';

@Component({
  selector: 'app-residents',
  standalone: true,
  imports: [ConfirmModalComponent],
  templateUrl: './residents.component.html',
  styleUrl: './residents.component.scss',
})
export class ResidentsComponent implements OnInit {
  facade = inject(ResidentFacade);

  showForm = false;
  formName = '';
  formEmail = '';
  formPassword = '';
  editingId: string | null = null;
  showDeleteConfirm = false;
  deletingResident: Resident | null = null;

  ngOnInit() {
    this.facade.loadResidents();
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (this.editingId) {
      await this.facade.updateResident(this.editingId, {
        name: this.formName,
        email: this.formEmail,
      });
    } else {
      await this.facade.createResident({
        name: this.formName,
        email: this.formEmail,
        password: this.formPassword,
      });
    }
    this.resetForm();
  }

  startEdit(resident: Resident) {
    this.editingId = resident.id;
    this.formName = resident.name;
    this.formEmail = resident.email;
    this.showForm = true;
  }

  resetForm() {
    this.showForm = false;
    this.editingId = null;
    this.formName = '';
    this.formEmail = '';
    this.formPassword = '';
  }

  confirmDelete(resident: Resident) {
    this.deletingResident = resident;
    this.showDeleteConfirm = true;
  }

  async onDeleteConfirm() {
    if (this.deletingResident) {
      await this.facade.deleteResident(this.deletingResident.id);
    }
    this.showDeleteConfirm = false;
    this.deletingResident = null;
  }
}
