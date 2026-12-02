import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable } from 'rxjs';
import { environment } from '../../enviroment';
export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  company: string | null;
  phone: string | null;
  email: string;
  createdAt: string;
}

export interface CreateCustomer {
  firstName: string;
  lastName: string;
  company?: string;
  phone?: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class CustomersService {

  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  private readonly apiUrl = `${environment.apiUrl}/customers`;

  private getHeaders(): HttpHeaders {
    let token: string | null = null;

    if (isPlatformBrowser(this.platformId)) {
      token = sessionStorage.getItem('access_token');
    }

    return new HttpHeaders({
      Authorization: token ? `Bearer ${token}` : ''
    });
  }

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(
      this.apiUrl,
      {
        headers: this.getHeaders()
      }
    );
  }

  createCustomer(customer: CreateCustomer): Observable<Customer> {
    return this.http.post<Customer>(
      this.apiUrl,
      customer,
      {
        headers: this.getHeaders()
      }
    );
  }

  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }
}
