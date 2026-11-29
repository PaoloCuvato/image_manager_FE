
import { Injectable, inject } from '@angular/core';

import {
  Auth as FirebaseAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from '@angular/fire/auth';

import type { User } from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private firebaseAuth = inject(FirebaseAuth);

  async loginWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();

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
