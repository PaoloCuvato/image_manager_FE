import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  isRegister = false;

  email = '';
  password = '';

  constructor(
    private authService: Auth,
    private router: Router
  ) {}

  async loginWithGoogle(): Promise<void> {
    try {
      await this.authService.loginWithGoogle();
      await this.router.navigate(['/home']);
    } catch (error) {
      console.error('Errore durante il login Google:', error);
    }
  }

  toggleMode(): void {
    this.isRegister = !this.isRegister;
    this.email = '';
    this.password = '';
  }

}
