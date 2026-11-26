
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ManagedImage {
  id: string;
  file: File;
  name: string;
  previewUrl: string;
  selected: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ImageManagerService {

  private imagesSubject = new BehaviorSubject<ManagedImage[]>([]);

  images$ = this.imagesSubject.asObservable();

  get images(): ManagedImage[] {
    return this.imagesSubject.value;
  }

  // Aggiunge le immagini alla libreria
  addImages(files: File[]): void {
    const newImages: ManagedImage[] = files
      .filter(file => file.type.startsWith('image/'))
      .map(file => ({
        id: crypto.randomUUID(),
        file: file,
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        selected: false
      }));

    this.imagesSubject.next([
      ...this.images,
      ...newImages
    ]);
  }

  // Seleziona o deseleziona un'immagine
  toggleSelection(id: string): void {
    const updatedImages = this.images.map(image =>
      image.id === id
        ? { ...image, selected: !image.selected }
        : image
    );

    this.imagesSubject.next(updatedImages);
  }

  // Elimina un'immagine
  removeImage(id: string): void {
    const image = this.images.find(item => item.id === id);

    if (image) {
      URL.revokeObjectURL(image.previewUrl);
    }

    this.imagesSubject.next(
      this.images.filter(image => image.id !== id)
    );
  }

  // Recupera solamente le immagini selezionate
  getSelectedImages(): ManagedImage[] {
    return this.images.filter(image => image.selected);
  }
}
