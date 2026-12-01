
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  inject
} from '@angular/core';

import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import {
  provideClientHydration,
  withEventReplay
} from '@angular/platform-browser';

import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import Aura from '@primeuix/themes/aura';

import { routes } from './app.routes';
import { firebaseConfig } from './firebase.config';

import {
  FirebaseApp,
  initializeApp,
  provideFirebaseApp
} from '@angular/fire/app';

import {
  getAuth,
  provideAuth
} from '@angular/fire/auth';

import {
  getFirestore,
  provideFirestore
} from '@angular/fire/firestore';

import {
  getDatabase,
  provideDatabase
} from '@angular/fire/database';

import {
  getStorage,
  provideStorage
} from '@angular/fire/storage';

import {
  getAI,
  provideAI
} from '@angular/fire/ai';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideRouter(routes),

    provideClientHydration(withEventReplay()),

    provideHttpClient(withFetch()),

    providePrimeNG({
      theme: {
        preset: Aura
      },
      ripple: true
    }),

    MessageService,

    provideFirebaseApp(() => initializeApp(firebaseConfig)),

    provideAuth(() => getAuth(inject(FirebaseApp))),

    provideFirestore(() => getFirestore()),

    provideDatabase(() => getDatabase()),

    provideStorage(() => getStorage()),

    provideAI(() => getAI())
  ]
};
