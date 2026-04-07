import { Component, inject, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthFacade } from '../../../features/auth/facade/auth.facade';
import { ToastComponent } from '../toast/toast.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  authFacade = inject(AuthFacade);
  collapsed = false;
  mobileOpen = false;

  private isMobile(): boolean {
    return window.innerWidth <= 768;
  }

  toggleSidebar() {
    this.collapsed = !this.collapsed;
    if (this.isMobile()) {
      this.mobileOpen = !this.mobileOpen;
    }
  }

  closeMobileSidebar() {
    this.mobileOpen = false;
  }

  @HostListener('window:resize')
  onResize() {
    if (!this.isMobile()) {
      this.mobileOpen = false;
      this.collapsed = false;
    } else {
      this.collapsed = true;
    }
  }
}
