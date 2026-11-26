
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';

interface Client {
  id: number;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
}

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule
  ],
  templateUrl: './clients.html',
  styleUrl: './clients.css'
})
export class Clients {

  clients: Client[] = [
    {
      id: 1,
      firstName: 'Marco',
      lastName: 'Rossi',
      company: 'Rossi Studio',
      email: 'marco.rossi@email.com',
      phone: '+39 333 1234567'
    },
    {
      id: 2,
      firstName: 'Giulia',
      lastName: 'Bianchi',
      company: 'Bianchi Design',
      email: 'giulia.bianchi@email.com',
      phone: '+39 347 9876543'
    },
    {
      id: 3,
      firstName: 'Luca',
      lastName: 'Verdi',
      company: 'Verdi Agency',
      email: 'luca.verdi@email.com',
      phone: '+39 320 4567890'
    }
  ];

  selectedClients: Client[] = [];

  showAddDialog = false;

  newClient: Client = this.emptyClient();

  private emptyClient(): Client {
    return {
      id: 0,
      firstName: '',
      lastName: '',
      company: '',
      email: '',
      phone: ''
    };
  }

  openAddDialog(): void {
    this.newClient = this.emptyClient();
    this.showAddDialog = true;
  }

  addClient(): void {
    if (
      !this.newClient.firstName.trim() ||
      !this.newClient.lastName.trim() ||
      !this.newClient.email.trim()
    ) {
      return;
    }

    const client: Client = {
      ...this.newClient,
      id: Date.now()
    };

    this.clients = [...this.clients, client];

    this.showAddDialog = false;
    this.newClient = this.emptyClient();
  }

  clearSelection(): void {
    this.selectedClients = [];
  }

  sendEmail(): void {
    if (this.selectedClients.length === 0) {
      return;
    }

    console.log('Selected clients:', this.selectedClients);
  }
}
