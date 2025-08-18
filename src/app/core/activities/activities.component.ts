import { Component } from '@angular/core';
import { NotificationService } from 'src/app/notification/notification.service';
import { routes } from 'src/app/shared/routes/routes';
import { ServiceService } from './service.service';
import { WebSocketService } from 'src/app/websocket/web-socket.service';

@Component({
  selector: 'app-activities',
  templateUrl: './activities.component.html',
  styleUrls: ['./activities.component.scss']
})
export class ActivitiesComponent {
  public routes = routes;
  public notificaciones: any[] = [];
  public channel: any;
  constructor(private notificationService: ServiceService, private webSocket: WebSocketService) {}

  ngOnInit() {
    this.cargarNotificaciones();
    this.channel = this.webSocket.initializeConnection();

    // Escuchar evento
    this.channel.listen('.appointment.created', (data: any) => {
      console.log('Evento recibido en el canal privado 2:', data);
      console.log('A agregar, es: ', data.response);
      this.actualizarNotificacion(data.response);
    });
  }

  ngOnDestroy() {
    this.webSocket.disconnect();
  }

  actualizarNotificacion(notification: any) {
    const index = this.notificaciones.findIndex((n: any) => n.id === notification.id);

    if (index !== -1) {
      // Si existe, reemplazamos por la notificación nueva
      this.notificaciones[index] = {
        ...this.notificaciones[index],
        ...notification
      };
    } else {
      // Si no existe, la agregamos
      this.notificaciones.unshift(notification);
    }
  }

  cargarNotificaciones() {
    this.notificationService.getNotificaciones().subscribe((res: any) => {
      console.log('Notificaciones', res);
      this.notificaciones = res;
    });
  }

  marcarLeida(id: string) {
    console.log('El id es: ', id);
    this.notificationService.updateNotification(id).subscribe(() => {
      this.cargarNotificaciones();
    });
  }
}
