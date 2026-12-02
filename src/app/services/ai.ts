import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroment';

export interface ImageAnalysis {
  isFashion: boolean;
  category: string;
  description: string;
  tags: string[];
  attributes: {
    colors: string[];
    materials: string[];
    patterns: string[];
    style: string[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class Ai {

  private readonly apiUrl = `${environment.apiUrl}/ai`;

  constructor(private http: HttpClient) {}

  analyzeImage(file: File): Observable<ImageAnalysis> {
    const formData = new FormData();

    formData.append('image', file);

    return this.http.post<ImageAnalysis>(
      `${this.apiUrl}/analyze`,
      formData
    );
  }
}