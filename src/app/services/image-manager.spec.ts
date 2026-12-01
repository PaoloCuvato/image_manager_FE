import { TestBed } from '@angular/core/testing';

import { ImageManagerService } from './image-manager';

describe('ImageManager', () => {
  let service: ImageManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImageManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
