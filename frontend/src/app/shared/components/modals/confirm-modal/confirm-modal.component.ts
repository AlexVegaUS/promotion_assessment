import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.scss',
})
export class ConfirmModalComponent {
  visible = input(false);
  title = input('Are you sure?');
  message = input('This action cannot be undone.');
  confirmText = input('Confirm');
  confirm = output();
  cancel = output();
}
