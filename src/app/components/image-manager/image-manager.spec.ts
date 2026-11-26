import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImageManager } from './image-manager';

describe('ImageManager', () => {
  let component: ImageManager;
  let fixture: ComponentFixture<ImageManager>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageManager],
    }).compileComponents();

    fixture = TestBed.createComponent(ImageManager);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
