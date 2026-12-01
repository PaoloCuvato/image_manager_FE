
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  Auth as FirebaseAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  authState
} from '@angular/fire/auth';

import type { User } from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private firebaseAuth = inject(FirebaseAuth);

  readonly user$: Observable<User | null> = authState(
    this.firebaseAuth
  );

  async loginWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();

    provider.setCustomParameters({
      prompt: 'select_account'
    });

    const result = await signInWithPopup(
      this.firebaseAuth,
      provider
    );

    return result.user;
  }

  async logout(): Promise<void> {
    await signOut(this.firebaseAuth);
  }

}
