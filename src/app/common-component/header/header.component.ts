import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServiceService } from 'src/app/core/activities/service.service';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { routes } from 'src/app/shared/routes/routes';
import { SideBarService } from 'src/app/shared/side-bar/side-bar.service';
import { WebSocketService } from 'src/app/websocket/web-socket.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  public routes = routes;
  public openBox = false;
  public miniSidebar = false;
  public addClass = false;
  public user: any;
  public notificaciones: any[] = [];
  public channel: any;

  constructor(
    public router: Router,
    private sideBar: SideBarService,
    public auth: AuthService,
    private notificationService: ServiceService,
    private webSocket: WebSocketService,
    private cdr: ChangeDetectorRef
  ) {
    this.sideBar.toggleSideBar.subscribe((res: string) => {
      this.miniSidebar = res == 'true';
    });

    let USER = localStorage.getItem('user');
    this.user = JSON.parse(USER ? USER : '{}');
  }

  ngOnInit() {
    this.cargarNotificaciones();
    this.channel = this.webSocket.initializeConnection();

    // Escuchar evento de citas
    this.channel.listen('.appointment.created', (data: any) => {
      console.log('Evento recibido en el canal privado (HEADER):', data);
      if (data.type == 'new') {
        this.addNotification(data.response);
      }
      if (data.type == 'update') {
        this.notificationReaded(0, data.response);
      }
    });

    // Escuchar evento de fin de ciclo académico
    this.channel.listen('.cycle.ended', (data: any) => {
      console.log('Evento de fin de ciclo recibido:', data);
      this.handleCycleEndNotification(data.response);
    });
  }

  handleCycleEndNotification(notification: any): void {
    // Agregar la notificación a la lista
    this.addNotification(notification);

    // Mostrar alerta específica para fin de ciclo
    if (this.user.roles?.includes('Estudiante')) {
      this.showCycleEndAlert(notification);
    }
  }

  showCycleEndAlert(notification: any): void {
    const message =
      notification.mensaje ||
      'El ciclo académico ha finalizado. Por favor, actualiza tus materias para el nuevo ciclo.';

    // Puedes usar un modal más elegante aquí
    if (confirm(`${message}\n\n¿Deseas actualizar tus materias ahora?`)) {
      this.navigateToSubjectsUpdate();
    } else {
      // Guardar en localStorage para recordar al usuario
      localStorage.setItem('pending_subject_update', 'true');
    }
  }

  navigateToSubjectsUpdate(): void {
    // Aquí rediriges a la página donde los estudiantes actualizan sus materias
    // this.router.navigate([this.routes.updateSubjects]);
    console.log('Redirigiendo a actualización de materias...');

    // Limpiar el flag de actualización pendiente
    localStorage.removeItem('pending_subject_update');
  }

  checkPendingSubjectUpdate(): void {
    const pendingUpdate = localStorage.getItem('pending_subject_update');
    if (pendingUpdate === 'true' && this.user.roles?.includes('Estudiante')) {
      this.showCycleEndAlert({ mensaje: 'Tienes una actualización de materias pendiente.' });
    }
  }

  addNotification(notification: any) {
    this.notificaciones.unshift(notification);
  }

  cargarNotificaciones() {
    this.notificationService.getNotificaciones().subscribe((res: any) => {
      this.notificaciones = res;
    });
  }

  cargarNotificacion(notification: any) {
    this.notificaciones.unshift(notification);
  }

  getRole() {
    let RoleName = '';
    this.user.roles?.forEach((rol: any) => {
      RoleName = rol;
    });
    return RoleName;
  }

  openBoxFunc() {
    this.openBox = !this.openBox;
    const mainWrapper = document.getElementsByClassName('main-wrapper')[0];
    if (this.openBox) {
      mainWrapper.classList.add('open-msg-box');
    } else {
      mainWrapper.classList.remove('open-msg-box');
    }
  }

  logout() {
    this.auth.logout();
  }

  public toggleSideBar(): void {
    this.sideBar.switchSideMenuPosition();
  }

  public toggleMobileSideBar(): void {
    this.sideBar.switchMobileSideBarPosition();
    this.addClass = !this.addClass;
    const root = document.getElementsByTagName('html')[0];
    const sidebar: any = document.getElementById('sidebar');
    if (this.addClass) {
      root.classList.add('menu-opened');
      sidebar.classList.add('opened');
    } else {
      root.classList.remove('menu-opened');
      sidebar.classList.remove('opened');
    }
  }

  get unreadCountText(): string {
    const count = this.notificaciones.filter((n) => !n.read_at).length;
    return count > 99 ? '99+' : count.toString();
  }

  notificationReaded(index: number, notification?: any) {
    if (notification) {
      index = this.notificaciones.findIndex((n) => n.id === notification.id);
    } else {
      notification = this.notificaciones[index];
      notification.read_at = 123; // un valor cualquiera
    }

    this.notificaciones[index] = {
      ...this.notificaciones[index],
      ...notification
    };
  }

  marcarLeida(id: string, index: number) {
    console.log('El id del notificacion: ', id);
    console.log('El index del array: ', index);
    this.notificationReaded(index);

    this.notificationService.updateNotification(id).subscribe(() => {});
  }
}
