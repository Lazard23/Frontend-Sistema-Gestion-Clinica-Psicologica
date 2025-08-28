import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuditComponent } from './audit.component';
import { AuditService } from './audit.service';

describe('AuditComponent', () => {
  let component: AuditComponent;
  let fixture: ComponentFixture<AuditComponent>;
  let auditServiceSpy: jasmine.SpyObj<AuditService>;

  const makeResponse = (items: any[] = [], meta: any = {}) => ({
    data: items,
    meta: {
      total: items.length,
      page: 1,
      per_page: 10,
      success_2xx: 0,
      errors_4xx: 0,
      errors_5xx: 0,
      ...meta,
    },
  });

  beforeEach(async () => {
    auditServiceSpy = jasmine.createSpyObj('AuditService', ['getLogs', 'export']);

    await TestBed.configureTestingModule({
      imports: [AuditComponent],
      providers: [{ provide: AuditService, useValue: auditServiceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditComponent);
    component = fixture.componentInstance;
  });

  it('carga ventana por defecto al iniciar y muestra data', () => {
    const items = [
      {
        actor: { name: 'Admin' },
        method: 'GET',
        status_code: 200,
        created_at: new Date().toISOString(),
        route: 'appointmet.index',
        path: 'api/appointmet',
      },
    ];
    auditServiceSpy.getLogs.and.returnValue(of(makeResponse(items)));

    fixture.detectChanges(); // ngOnInit -> fetchLogs()

    expect(auditServiceSpy.getLogs).toHaveBeenCalled();
    expect(component.auditLogs.length).toBe(1);
    const el: HTMLElement = fixture.nativeElement as HTMLElement;
    // Export buttons visible cuando hay data
    expect(el.querySelector('.download-grp')).toBeTruthy();
  });

  it('oculta controles cuando no hay registros', () => {
    auditServiceSpy.getLogs.and.returnValue(of(makeResponse([])));

    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement as HTMLElement;
    // No hay exportes
    expect(el.querySelector('.download-grp')).toBeFalsy();
    // No hay filtro método
    expect(el.querySelector('select.form-control')).toBeFalsy();
  });

  it('filtra por email al aplicar', () => {
    auditServiceSpy.getLogs.and.returnValues(
      of(makeResponse([{ actor: { name: 'A' }, method: 'GET', status_code: 200 }])), // inicial
      of(makeResponse([{ actor: { name: 'User X' }, method: 'POST', status_code: 201 }])) // tras filtrar
    );

    fixture.detectChanges();
    expect(auditServiceSpy.getLogs).toHaveBeenCalledTimes(1);

    component.actorEmail = 'userx@example.com';
    component.applyFilters();

    expect(auditServiceSpy.getLogs).toHaveBeenCalledTimes(2);
    const lastCallArgs = auditServiceSpy.getLogs.calls.mostRecent().args[0];
    expect(lastCallArgs.actor_email).toBe('userx@example.com');
  });

  it('refresh vuelve a página 1 y vuelve a consultar', () => {
    auditServiceSpy.getLogs.and.returnValue(of(makeResponse([{ actor: { name: 'A' }, method: 'GET', status_code: 200 }])));
    fixture.detectChanges();

    component.currentPage = 3;
    component.refresh();

    expect(component.currentPage).toBe(1);
    expect(auditServiceSpy.getLogs).toHaveBeenCalledTimes(2);
  });

  it('aplica rango de fechas al cambiar ambas', () => {
    auditServiceSpy.getLogs.and.returnValues(
      of(makeResponse([{ actor: { name: 'A' }, method: 'GET', status_code: 200 }])), // inicial
      of(makeResponse([{ actor: { name: 'B' }, method: 'GET', status_code: 200 }])) // tras fecha
    );
    fixture.detectChanges();

    component.startDate = '2025-08-01';
    component.endDate = '2025-08-02';
    component.filterByDate();

    const lastCallArgs = auditServiceSpy.getLogs.calls.mostRecent().args[0];
    expect(lastCallArgs.from).toBe('2025-08-01');
    expect(lastCallArgs.to).toBe('2025-08-02');
  });
});

