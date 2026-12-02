import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable } from 'rxjs';
import { environment } from '../../enviroment';
@Injectable({
  providedIn: 'root',
})
export class MailService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  private readonly apiUrl = `${environment.apiUrl}/mail/send`;

  sendEmail(
    recipients: string[],
    subject: string,
    message: string,
    attachments: File[]
  ): Observable<{ message: string; sent: string[] }> {
    const formData = new FormData();

    formData.append('recipients', JSON.stringify(recipients));
    formData.append('subject', subject);
    formData.append('message', message);

    attachments.forEach(file => {
      formData.append('attachments', file, file.name);
    });

    let headers = new HttpHeaders();

    if (isPlatformBrowser(this.platformId)) {
      const token = sessionStorage.getItem('access_token');

      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return this.http.post<{ message: string; sent: string[] }>(
      this.apiUrl,
      formData,
      { headers }
    );
  }
}