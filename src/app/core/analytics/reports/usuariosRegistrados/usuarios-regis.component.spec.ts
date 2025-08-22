import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuariosRegisComponent } from './usuarios-regis.component';

describe('UsuariosRegistradosComponent', () => {
  let component: UsuariosRegisComponent;
  let fixture: ComponentFixture<UsuariosRegisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UsuariosRegisComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(UsuariosRegisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
