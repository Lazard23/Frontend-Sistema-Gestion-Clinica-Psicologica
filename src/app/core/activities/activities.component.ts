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

      if (data.type == 'new') {
        this.addNotification(data.response);
      }
      if (data.type == 'update') {
        this.notificationReaded(0, data.response); //
      }
    });
  }

  ngOnDestroy() {
    this.webSocket.disconnect();
  }

  addNotification(notification: any) {
    this.notificaciones.unshift(notification);
  }

  cargarNotificaciones() {
    this.notificationService.getNotificaciones().subscribe((res: any) => {
      console.log('Notificaciones', res);
      this.notificaciones = res;
    });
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
