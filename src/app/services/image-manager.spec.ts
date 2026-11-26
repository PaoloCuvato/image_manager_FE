import { TestBed } from '@angular/core/testing';

import { ImageManager } from './image-manager';

describe('ImageManager', () => {
  let service: ImageManager;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImageManager);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
