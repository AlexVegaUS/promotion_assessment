import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-modal',
  standalone: true,
  templateUrl: './error-modal.component.html',
  styleUrl: './error-modal.component.scss',
})
export class ErrorModalComponent {
  visible = input(false);
  title = input('Something went wrong');
  message = input('An unexpected error occurred. Please try again.');
  close = output();
}
