import { Component } from '@angular/core';
import { NotificationService } from 'src/app/notification/notification.service';
import { routes } from 'src/app/shared/routes/routes';
import { ServiceService } from './service.service';

@Component({
  selector: 'app-activities',
  templateUrl: './activities.component.html',
  styleUrls: ['./activities.component.scss']
})
export class ActivitiesComponent {
  public routes = routes;
  public notificaciones: any[] = [];
  constructor(private notificationService: ServiceService) {}

  ngOnInit() {
    this.cargarNotificaciones();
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
