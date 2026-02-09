import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServiceService } from 'src/app/core/activities/service.service';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { routes } from 'src/app/shared/routes/routes';
import { SideBarService } from 'src/app/shared/side-bar/side-bar.service';
import { WebSocketService } from 'src/app/websocket/web-socket.service';
import { EmotionalChatStateService } from 'src/app/emotional-support/services/emotional-chat-state.service';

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

  IS_DOCTOR: boolean = false;
  IS_STUDENT: boolean = false;

  // --- NUEVAS PROPIEDADES PARA EL MODAL ---
  public showSubjectUpdateModal = false;
  public cycleEndNotification: any = null;
  // ----------------------------------------

  constructor(
    public router: Router,
    private sideBar: SideBarService,
    public auth: AuthService,
    private notificationService: ServiceService,
    private webSocket: WebSocketService,
    private cdr: ChangeDetectorRef,
    private emotionalChatState: EmotionalChatStateService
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

    if (
      this.user.roles.includes('Super-Admin') ||
      this.user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'))
    ) {
      this.IS_DOCTOR = true;
    }

    // Verificar si el usuario es estudiante
    if (
      this.user.roles.includes('Estudiante') ||
      this.user.roles.some((r: string) => r.toUpperCase().includes('STUDENT'))
    ) {
      this.IS_STUDENT = true;
    }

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

    // Verificar si hay actualización pendiente al cargar
    this.checkPendingSubjectUpdate();
  }

  handleCycleEndNotification(notification: any): void {
    // Agregar la notificación a la lista
    this.addNotification(notification);

    // Guardar en localStorage que necesita actualizar materias
    localStorage.setItem('pending_subject_update', 'true');
    localStorage.setItem('cycle_end_notification', JSON.stringify(notification));

    // Mostrar modal obligatorio si es estudiante
    if (this.user.roles?.includes('Estudiante')) {
      // Usamos la nueva función
      this.openSubjectUpdateModal(notification);
    }
  }

  checkPendingSubjectUpdate(): void {
    const pendingUpdate = localStorage.getItem('pending_subject_update');
    if (pendingUpdate === 'true' && this.user.roles?.includes('Estudiante')) {
      const notification = localStorage.getItem('cycle_end_notification');
      const notificationData = notification
        ? JSON.parse(notification)
        : {
            // Objeto por defecto si no hay nada en localStorage
            mensaje:
              'El ciclo académico ha finalizado. Debes actualizar tus materias para continuar.'
          };
      this.openSubjectUpdateModal(notificationData);
    }
  }

  openSubjectUpdateModal(notification: any): void {
    this.cycleEndNotification = notification;
    this.showSubjectUpdateModal = true;
    document.body.style.overflow = 'hidden'; // Congelar scroll de fondo
  }

  goToProfileAndUpdateSubjects(): void {
    this.router.navigate([this.routes.profile]);
    this.showSubjectUpdateModal = false;
    document.body.style.overflow = 'auto';

    // Opcional: Limpiar el flag aquí si la navegación al perfil implica que ya va a actualizar.
    // localStorage.removeItem('pending_subject_update');
  }

  navigateToSubjectsUpdate(): void {
    // Aquí rediriges a la página donde los estudiantes actualizan sus materias
    // this.router.navigate([this.routes.updateSubjects]);
    console.log('Redirigiendo a actualización de materias...');

    // Limpiar el flag de actualización pendiente
    localStorage.removeItem('pending_subject_update');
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

  openEmotionalChat(): void {
    this.router.navigate(['/emotional-checkins/chat']);
  }
}
