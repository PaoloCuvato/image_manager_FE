
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { Ai } from './ai';
import type { ImageAnalysis } from './ai';

export type ImageStatus =
  | 'waiting'
  | 'preparing'
  | 'ready'
  | 'error';

export type AiStatus =
  | 'waiting'
  | 'analyzing'
  | 'completed'
  | 'error';

export type ReviewStatus =
  | 'review'
  | 'approved'
  | 'rejected';

export interface ManagedImage {
  id: string;
  file: File;
  name: string;
  previewUrl: string;
  selected: boolean;
  progress: number;
  status: ImageStatus;
  errorMessage?: string;
  description: string;
  addedAt: number;

  aiStatus: AiStatus;
  aiResult?: ImageAnalysis;
  aiError?: string;

  reviewStatus: ReviewStatus;
  customTags: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ImageManagerService {

  private imagesSubject = new BehaviorSubject<ManagedImage[]>([]);

  images$ = this.imagesSubject.asObservable();

  constructor(private aiService: Ai) {}

  get images(): ManagedImage[] {
    return this.imagesSubject.value;
  }

  addImages(files: File[]): void {
    const newImages: ManagedImage[] = files
      .filter(file =>
        ['image/jpeg', 'image/png'].includes(file.type)
      )
      .map(file => ({
        id: crypto.randomUUID(),
        file,
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        selected: false,
        progress: 0,
        status: 'waiting',
        description: '',
        addedAt: Date.now(),
        aiStatus: 'waiting',
        reviewStatus: 'review',
        customTags: []
      }));

    this.imagesSubject.next([
      ...this.images,
      ...newImages
    ]);

    this.prepareImages(newImages);
  }

  private async prepareImages(images: ManagedImage[]): Promise<void> {
    let index = 0;

    const worker = async (): Promise<void> => {
      while (index < images.length) {
        const currentIndex = index++;
        const image = images[currentIndex];

        await this.prepareImage(image);
      }
    };

    const workers = Array.from(
      { length: Math.min(3, images.length) },
      () => worker()
    );

    await Promise.all(workers);
  }

  private prepareImage(image: ManagedImage): Promise<void> {
    return new Promise(resolve => {
      const reader = new FileReader();

      this.updateImage(image.id, {
        status: 'preparing',
        progress: 0
      });

      reader.onprogress = event => {
        if (event.lengthComputable) {
          const progress = Math.round(
            (event.loaded / event.total) * 100
          );

          this.updateImage(image.id, {
            progress,
            status: 'preparing'
          });
        }
      };

      reader.onload = () => {
        this.updateImage(image.id, {
          progress: 100,
          status: 'ready'
        });

        this.analyzeImage(image);

        resolve();
      };

      reader.onerror = () => {
        this.updateImage(image.id, {
          status: 'error',
          errorMessage: 'Unable to read this image.'
        });

        resolve();
      };

      reader.readAsArrayBuffer(image.file);
    });
  }

  private analyzeImage(image: ManagedImage): void {
    this.updateImage(image.id, {
      aiStatus: 'analyzing',
      aiError: undefined
    });

    this.aiService.analyzeImage(image.file).subscribe({
      next: (result: ImageAnalysis) => {
        this.updateImage(image.id, {
          aiStatus: 'completed',
          aiResult: result,
          description: result.description
        });
      },
      error: (error: unknown) => {
        console.error('Image analysis failed:', error);

        this.updateImage(image.id, {
          aiStatus: 'error',
          aiError: 'Unable to analyze this image.'
        });
      }
    });
  }

  private updateImage(
    id: string,
    changes: Partial<ManagedImage>
  ): void {
    const updatedImages = this.images.map(image =>
      image.id === id
        ? { ...image, ...changes }
        : image
    );

    this.imagesSubject.next(updatedImages);
  }

  updateDescription(id: string, description: string): void {
    this.updateImage(id, {
      description
    });
  }

  updateReviewStatus(id: string, reviewStatus: ReviewStatus): void {
    this.updateImage(id, {
      reviewStatus
    });
  }

  addCustomTag(id: string, tag: string): void {
    const normalizedTag = tag.trim();

    if (!normalizedTag) {
      return;
    }

    const image = this.images.find(item => item.id === id);

    if (!image) {
      return;
    }

    const alreadyExists = image.customTags.some(
      existingTag =>
        existingTag.toLowerCase() === normalizedTag.toLowerCase()
    );

    if (alreadyExists) {
      return;
    }

    this.updateImage(id, {
      customTags: [
        ...image.customTags,
        normalizedTag
      ]
    });
  }

  removeCustomTag(id: string, tag: string): void {
    const image = this.images.find(item => item.id === id);

    if (!image) {
      return;
    }

    this.updateImage(id, {
      customTags: image.customTags.filter(
        existingTag => existingTag !== tag
      )
    });
  }

  toggleSelection(id: string): void {
    const updatedImages = this.images.map(image =>
      image.id === id
        ? { ...image, selected: !image.selected }
        : image
    );

    this.imagesSubject.next(updatedImages);
  }

  removeImage(id: string): void {
    const image = this.images.find(item => item.id === id);

    if (image) {
      URL.revokeObjectURL(image.previewUrl);
    }

    this.imagesSubject.next(
      this.images.filter(image => image.id !== id)
    );
  }

  getSelectedImages(): ManagedImage[] {
    return this.images.filter(image => image.selected);
  }
}
