import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttentionHoursComponent } from './attention-hours.component';

describe('AttentionHoursComponent', () => {
  let component: AttentionHoursComponent;
  let fixture: ComponentFixture<AttentionHoursComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttentionHoursComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttentionHoursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
