import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { environment } from '../../enviroment';
import {
  Auth as FirebaseAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  authState
} from '@angular/fire/auth';

import type { User } from 'firebase/auth';

// USER MODEL

export interface AppUser {
  id: number | string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// API RESPONSES

interface LoginResponse {
  access_token: string;
}

interface RegisterResponse {
  id: number;
  email: string;
  createdAt: string;
}

interface ProfileResponse {
  id: number;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private firebaseAuth = inject(FirebaseAuth);
  private http = inject(HttpClient);

  private readonly apiUrl = environment.apiUrl;

  private userSubject = new BehaviorSubject<AppUser | null>(null);

  readonly user$ = this.userSubject.asObservable();

  constructor() {

    authState(this.firebaseAuth).subscribe(firebaseUser => {

      if (firebaseUser) {
        this.userSubject.next(this.mapFirebaseUser(firebaseUser));
      } else {
        this.loadBackendUser();
      }

    });

  }

  // GOOGLE LOGIN

  async loginWithGoogle(): Promise<User> {

    const provider = new GoogleAuthProvider();

    provider.setCustomParameters({
      prompt: 'select_account'
    });

    const result = await signInWithPopup(
      this.firebaseAuth,
      provider
    );

    sessionStorage.removeItem('access_token');

    this.userSubject.next(
      this.mapFirebaseUser(result.user)
    );

    return result.user;
  }

  // EMAIL AND PASSWORD LOGIN

  async loginWithCredentials(
    email: string,
    password: string
  ): Promise<void> {

    if (this.firebaseAuth.currentUser) {
      await signOut(this.firebaseAuth);
    }

    const response = await firstValueFrom(
      this.http.post<LoginResponse>(
        `${this.apiUrl}/auth/login`,
        {
          email,
          password
        }
      )
    );

    sessionStorage.setItem(
      'access_token',
      response.access_token
    );

    await this.loadBackendUser();
  }

  // EMAIL AND PASSWORD REGISTER

  async register(
    email: string,
    password: string
  ): Promise<RegisterResponse> {

    return await firstValueFrom(
      this.http.post<RegisterResponse>(
        `${this.apiUrl}/users`,
        {
          email,
          password
        }
      )
    );
  }

  // LOAD BACKEND USER

  private async loadBackendUser(): Promise<void> {

    const token = sessionStorage.getItem('access_token');

    if (!token) {
      this.userSubject.next(null);
      return;
    }

    try {

      const profile = await firstValueFrom(
        this.http.get<ProfileResponse>(
          `${this.apiUrl}/auth/profile`,
          {
            headers: new HttpHeaders({
              Authorization: `Bearer ${token}`
            })
          }
        )
      );

      this.userSubject.next({
        id: profile.id,
        email: profile.email,
        displayName: profile.email.split('@')[0],
        photoURL: null
      });

    } catch (error) {

      console.error('Error loading user profile:', error);
      this.userSubject.next(null);

    }

  }

  // MAP FIREBASE USER

  private mapFirebaseUser(user: User): AppUser {

    return {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL
    };

  }

  // LOGOUT

  async logout(): Promise<void> {

    sessionStorage.removeItem('access_token');

    if (this.firebaseAuth.currentUser) {
      await signOut(this.firebaseAuth);
    }

    this.userSubject.next(null);
  }

}
