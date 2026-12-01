
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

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

  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: Auth,
    private router: Router
  ) {}

  async submitCredentials(): Promise<void> {

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {

      if (this.isRegister) {

        await this.authService.register(
          this.email,
          this.password
        );

        this.isRegister = false;
        this.password = '';

        this.errorMessage = 'Account created successfully. You can now sign in.';

      } else {

        await this.authService.loginWithCredentials(
          this.email,
          this.password
        );

        await this.router.navigate(['/home']);

      }

    } catch (error) {

      console.error('Authentication error:', error);

      if (error instanceof HttpErrorResponse) {
        this.errorMessage =
          error.error?.message || 'Authentication failed. Please try again.';
      } else {
        this.errorMessage = 'An unexpected error occurred.';
      }

    } finally {
      this.isLoading = false;
    }

  }

  async loginWithGoogle(): Promise<void> {

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {

      await this.authService.loginWithGoogle();

      await this.router.navigate(['/home']);

    } catch (error) {

      console.error('Google login error:', error);

      this.errorMessage = 'Google login failed. Please try again.';

    } finally {
      this.isLoading = false;
    }

  }

  toggleMode(): void {

    this.isRegister = !this.isRegister;

    this.email = '';
    this.password = '';
    this.errorMessage = '';

  }

}
