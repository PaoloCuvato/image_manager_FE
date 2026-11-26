
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImageManagerService } from '../../services/image-manager';

@Component({
  selector: 'app-image-manager',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-manager.html',
  styleUrl: './image-manager.css',
})
export class ImageManager {
  selectedImage: any = null;

  images$: ImageManagerService['images$'];
  isDragging = false;

  constructor(public imageManager: ImageManagerService) {
    this.images$ = imageManager.images$;
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files) {
      this.imageManager.addImages(Array.from(input.files));
      input.value = '';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;

    if (event.dataTransfer?.files) {
      this.imageManager.addImages(Array.from(event.dataTransfer.files));
    }
  }

  toggleImage(id: string): void {
    this.imageManager.toggleSelection(id);
  }

  removeImage(id: string): void {
    this.imageManager.removeImage(id);

    if (this.selectedImage?.id === id) {
      this.closeDetails();
    }
  }

  openDetails(image: any): void {
    this.selectedImage = image;
  }

  closeDetails(): void {
    this.selectedImage = null;
  }

  get selectedCount(): number {
    return this.imageManager.getSelectedImages().length;
  }

  get imageType(): string {
    return this.selectedImage?.file?.type || 'Unknown';
  }

  get imageSize(): string {
    const bytes = this.selectedImage?.file?.size || 0;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  get imageDate(): string {
    const date = this.selectedImage?.file?.lastModified;

    return date
      ? new Date(date).toLocaleDateString()
      : 'Unknown';
  }
}
