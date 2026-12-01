
import {
  Component,
  ChangeDetectorRef,
  NgZone
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import * as exifr from 'exifr';

import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';

import {
  ImageManagerService,
  ManagedImage,
  ReviewStatus
} from '../../services/image-manager';

@Component({
  selector: 'app-image-manager',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TagModule,
    SelectModule,
    InputTextModule
  ],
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

  searchText = '';
  selectedTag = '';
  selectedReviewStatus = 'all';
  sortBy = 'newest';

  customTagInput = '';

  reviewStatusOptions = [
    { label: 'All images', value: 'all' },
    { label: 'To review', value: 'review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' }
  ];

  sortOptions = [
    { label: 'Newest first', value: 'newest' },
    { label: 'Oldest first', value: 'oldest' },
    { label: 'Name A–Z', value: 'name' }
  ];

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

    this.customTagInput = '';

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

    this.customTagInput = '';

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

  getImageTags(image: ManagedImage): string[] {
    const aiTags = image.aiResult?.tags ?? [];
    const customTags = image.customTags ?? [];

    return [
      ...new Set([
        ...aiTags,
        ...customTags
      ])
    ];
  }

  getAllTags(images: ManagedImage[]): string[] {
    const tags = images.flatMap(image =>
      this.getImageTags(image)
    );

    return [...new Set(tags)].sort(
      (a, b) => a.localeCompare(b)
    );
  }

  filterByTag(tag: string): void {
    this.selectedTag =
      this.selectedTag === tag ? '' : tag;
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedTag = '';
    this.selectedReviewStatus = 'all';
    this.sortBy = 'newest';
  }

  getFilteredImages(images: ManagedImage[]): ManagedImage[] {
    const search = this.searchText.trim().toLowerCase();

    let filteredImages = images.filter(image => {
      const matchesSearch =
        !search ||
        image.name.toLowerCase().includes(search) ||
        image.description.toLowerCase().includes(search) ||
        this.getImageTags(image).some(tag =>
          tag.toLowerCase().includes(search)
        );

      const matchesTag =
        !this.selectedTag ||
        this.getImageTags(image).includes(this.selectedTag);

      const matchesReviewStatus =
        this.selectedReviewStatus === 'all' ||
        image.reviewStatus === this.selectedReviewStatus;

      return (
        matchesSearch &&
        matchesTag &&
        matchesReviewStatus
      );
    });

    filteredImages = [...filteredImages];

    switch (this.sortBy) {
      case 'oldest':
        filteredImages.sort(
          (a, b) => a.addedAt - b.addedAt
        );
        break;

      case 'name':
        filteredImages.sort(
          (a, b) => a.name.localeCompare(b.name)
        );
        break;

      case 'newest':
      default:
        filteredImages.sort(
          (a, b) => b.addedAt - a.addedAt
        );
        break;
    }

    return filteredImages;
  }

  getReviewStatusLabel(status: ReviewStatus): string {
    switch (status) {
      case 'review':
        return 'To review';

      case 'approved':
        return 'Approved';

      case 'rejected':
        return 'Rejected';
    }
  }

  changeReviewStatus(status: ReviewStatus): void {
    if (!this.selectedImage) {
      return;
    }

    this.imageManager.updateReviewStatus(
      this.selectedImage.id,
      status
    );
  }

  addCustomTag(): void {
    if (!this.selectedImage) {
      return;
    }

    const tag = this.customTagInput.trim();

    if (!tag) {
      return;
    }

    this.imageManager.addCustomTag(
      this.selectedImage.id,
      tag
    );

    this.customTagInput = '';
  }

  removeCustomTag(tag: string): void {
    if (!this.selectedImage) {
      return;
    }

    this.imageManager.removeCustomTag(
      this.selectedImage.id,
      tag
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
