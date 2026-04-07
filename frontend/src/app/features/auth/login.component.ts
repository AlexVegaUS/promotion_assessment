import { Component, inject } from '@angular/core';
import { AuthFacade } from './facade/auth.facade';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  facade = inject(AuthFacade);

  email = '';
  password = '';
  showPassword = false;
  emailFocused = false;
  passwordFocused = false;

  async onSubmit(event: Event) {
    event.preventDefault();
    this.facade.error.set(null);

    const emailVal = this.email.trim();
    const passVal = this.password;

    if (!emailVal || !passVal) {
      this.facade.error.set('Please enter your email and password.');
      return;
    }

    await this.facade.login(emailVal, passVal);
  }
}
