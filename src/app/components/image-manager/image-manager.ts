
import { Component, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subscription } from 'rxjs';
import * as exifr from 'exifr';
import { TagModule } from 'primeng/tag';

import {
  ImageManagerService,
  ManagedImage,
} from '../../services/image-manager';

@Component({
  selector: 'app-image-manager',
  standalone: true,
  imports: [CommonModule, TagModule],
  templateUrl: './image-manager.html',
  styleUrl: './image-manager.css',
})
export class ImageManager {

  selectedImage: ManagedImage | null = null;

  images$: Observable<ManagedImage[]>;
  isDragging = false;

  private imagesSubscription: Subscription;

  imageWidth = 0;
  imageHeight = 0;

  imageDateTaken = 'Not available';
  cameraMake = 'Not available';
  cameraModel = 'Not available';

  constructor(
    public imageManager: ImageManagerService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    this.images$ = imageManager.images$;

    this.imagesSubscription = this.images$.subscribe(images => {
      if (!this.selectedImage) {
        return;
      }

      const updatedImage = images.find(
        image => image.id === this.selectedImage?.id
      );

      if (updatedImage) {
        this.selectedImage = updatedImage;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy(): void {
    this.imagesSubscription.unsubscribe();
  }

  private updateView(callback: () => void): void {
    this.ngZone.run(() => {
      callback();
      this.cdr.detectChanges();
    });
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
      this.imageManager.addImages(
        Array.from(event.dataTransfer.files)
      );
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

  openDetails(image: ManagedImage): void {
    this.selectedImage = image;

    this.imageWidth = 0;
    this.imageHeight = 0;

    this.imageDateTaken = 'Not available';
    this.cameraMake = 'Not available';
    this.cameraModel = 'Not available';

    this.cdr.detectChanges();

    this.loadImageDimensions(image);
    this.loadExifMetadata(image);
  }

  closeDetails(): void {
    this.selectedImage = null;

    this.imageWidth = 0;
    this.imageHeight = 0;

    this.imageDateTaken = 'Not available';
    this.cameraMake = 'Not available';
    this.cameraModel = 'Not available';

    this.cdr.detectChanges();
  }

  private loadImageDimensions(image: ManagedImage): void {
    const imageElement = new Image();

    imageElement.onload = () => {
      if (this.selectedImage?.id !== image.id) {
        return;
      }

      this.updateView(() => {
        this.imageWidth = imageElement.naturalWidth;
        this.imageHeight = imageElement.naturalHeight;
      });
    };

    imageElement.onerror = () => {
      if (this.selectedImage?.id !== image.id) {
        return;
      }

      this.updateView(() => {
        this.imageWidth = 0;
        this.imageHeight = 0;
      });
    };

    imageElement.src = image.previewUrl;
  }

  private async loadExifMetadata(image: ManagedImage): Promise<void> {
    this.updateView(() => {
      this.imageDateTaken = 'Not available';
      this.cameraMake = 'Not available';
      this.cameraModel = 'Not available';
    });

    try {
      const metadata = await exifr.parse(image.file);

      if (this.selectedImage?.id !== image.id) {
        return;
      }

      this.updateView(() => {
        if (!metadata) {
          return;
        }

        const dateValue =
          metadata.DateTimeOriginal ?? metadata.CreateDate;

        if (dateValue) {
          const date = new Date(dateValue);

          if (!isNaN(date.getTime())) {
            this.imageDateTaken = date.toLocaleString();
          }
        }

        this.cameraMake = metadata.Make || 'Not available';
        this.cameraModel = metadata.Model || 'Not available';
      });

    } catch (error) {
      console.error('Error reading EXIF metadata:', error);

      if (this.selectedImage?.id === image.id) {
        this.updateView(() => {
          this.imageDateTaken = 'Not available';
          this.cameraMake = 'Not available';
          this.cameraModel = 'Not available';
        });
      }
    }
  }

  onDescriptionChange(description: string): void {
    if (!this.selectedImage) {
      return;
    }

    this.selectedImage = {
      ...this.selectedImage,
      description
    };

    this.imageManager.updateDescription(
      this.selectedImage.id,
      description
    );
  }

  get selectedCount(): number {
    return this.imageManager.getSelectedImages().length;
  }

  get totalImages(): number {
    return this.imageManager.images.length;
  }

  get waitingCount(): number {
    return this.imageManager.images.filter(
      image => image.status === 'waiting'
    ).length;
  }

  get preparingCount(): number {
    return this.imageManager.images.filter(
      image => image.status === 'preparing'
    ).length;
  }

  get readyCount(): number {
    return this.imageManager.images.filter(
      image => image.status === 'ready'
    ).length;
  }

  get errorCount(): number {
    return this.imageManager.images.filter(
      image => image.status === 'error'
    ).length;
  }

  getStatusLabel(image: ManagedImage): string {
    switch (image.status) {
      case 'waiting':
        return 'Waiting';

      case 'preparing':
        return 'Preparing';

      case 'ready':
        return 'Completed';

      case 'error':
        return 'Error';
    }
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

  get imageDimensions(): string {
    if (!this.imageWidth || !this.imageHeight) {
      return 'Loading...';
    }

    return `${this.imageWidth} × ${this.imageHeight} px`;
  }

  get imageDate(): string {
    const date = this.selectedImage?.file?.lastModified;

    return date
      ? new Date(date).toLocaleDateString()
      : 'Unknown';
  }

  get imageAddedDate(): string {
    return this.selectedImage?.addedAt
      ? new Date(this.selectedImage.addedAt).toLocaleDateString()
      : 'Unknown';
  }
}
