
import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';

import { Auth } from '../../services/auth';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    AsyncPipe,
    ButtonModule
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {

  @Output() close = new EventEmitter<void>();

  imageLoadError = false;

  constructor(
    public authService: Auth
  ) {}

  closeSidebar(): void {
    this.close.emit();
  }

  onImageError(): void {
    this.imageLoadError = true;
  }

}
