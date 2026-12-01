
import {
  Component,
  inject,
  afterNextRender,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PLATFORM_ID } from '@angular/core';
import { forkJoin } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';

import {
  CreateCustomer,
  Customer,
  CustomersService
} from '../../services/customers';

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

  private customersService = inject(CustomersService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  mockClients: Customer[] = [
    {
      id: -1,
      firstName: 'Marco',
      lastName: 'Rossi',
      company: 'Rossi Studio',
      email: 'marco.rossi@email.com',
      phone: '+39 333 1234567',
      createdAt: ''
    },
    {
      id: -2,
      firstName: 'Giulia',
      lastName: 'Bianchi',
      company: 'Bianchi Design',
      email: 'giulia.bianchi@email.com',
      phone: '+39 347 9876543',
      createdAt: ''
    },
    {
      id: -3,
      firstName: 'Luca',
      lastName: 'Verdi',
      company: 'Verdi Agency',
      email: 'luca.verdi@email.com',
      phone: '+39 320 4567890',
      createdAt: ''
    }
  ];

  clients: Customer[] = [...this.mockClients];

  selectedClients: Customer[] = [];

  showAddDialog = false;

  newClient: CreateCustomer = this.emptyClient();

  constructor() {
    afterNextRender(() => {
      setTimeout(() => {
        this.loadClients();
      }, 0);
    });
  }

  private emptyClient(): CreateCustomer {
    return {
      firstName: '',
      lastName: '',
      company: '',
      email: '',
      phone: ''
    };
  }

  loadClients(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.customersService.getCustomers().subscribe({
      next: (customers) => {
        this.clients = [
          ...this.mockClients,
          ...customers
        ];

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading customers:', error);
      }
    });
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

    const customer: CreateCustomer = {
      firstName: this.newClient.firstName.trim(),
      lastName: this.newClient.lastName.trim(),
      company: this.newClient.company?.trim() || '',
      email: this.newClient.email.trim(),
      phone: this.newClient.phone?.trim() || ''
    };

    this.customersService.createCustomer(customer).subscribe({
      next: (createdClient) => {
        this.clients = [
          ...this.clients,
          createdClient
        ];

        this.showAddDialog = false;
        this.newClient = this.emptyClient();

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating customer:', error);
      }
    });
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

  deleteSelectedClients(): void {
    if (this.selectedClients.length === 0) {
      return;
    }

    const selectedIds = this.selectedClients.map(
      client => client.id
    );

    const databaseIds = selectedIds.filter(
      id => id > 0
    );

    const removeFromTable = (): void => {
      this.clients = this.clients.filter(
        client => !selectedIds.includes(client.id)
      );

      this.selectedClients = [];

      this.cdr.detectChanges();
    };

    if (databaseIds.length === 0) {
      removeFromTable();
      return;
    }

    forkJoin(
      databaseIds.map(id =>
        this.customersService.deleteCustomer(id)
      )
    ).subscribe({
      next: () => {
        removeFromTable();
      },
      error: (error) => {
        console.error('Error deleting customers:', error);
      }
    });
  }
}
