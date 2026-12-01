
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './components/sidebar/sidebar';

import { Auth as FirebaseAuth } from '@angular/fire/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { ToastModule } from 'primeng/toast';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Sidebar,
    RouterOutlet,
    ToastModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {

  sidebarOpen = false;
  isAuthenticated = false;

  private platformId = inject(PLATFORM_ID);
  private firebaseAuth = inject(FirebaseAuth);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      onAuthStateChanged(this.firebaseAuth, (user) => {
        this.isAuthenticated = !!user;
      });
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }
}
