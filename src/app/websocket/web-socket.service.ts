import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../shared/auth/auth.service';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { environment } from 'src/environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private echo: any;
  private channel: any;

  constructor(private http: HttpClient, private authService: AuthService) {}

  initializeConnection(): void {
    if (!this.authService.user?.id) {
      console.error('No hay usuario autenticado para conectar WebSocket');
      return;
    }

    // Configurar Pusher
    (window as any).Pusher = Pusher;

    this.echo = new Echo({
      broadcaster: 'pusher',
      key: environment.reverbKey,
      wsHost: environment.reverbHost,
      wsPort: environment.reverbPort,
      forceTLS: false,
      disableStats: true,
      cluster: '',
      enabledTransports: ['ws', 'wss'],
      authEndpoint: `${environment.URL_BACKEND}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${this.authService.token}`
        }
      }
    });

    // Suscribirse al canal privado
    const channelName = `App.Models.User.${this.authService.user.id}`;
    console.log(`Intentando suscribirse al canal: ${channelName}`);

    // Manejar errores de conexión
    this.echo.connector.pusher.connection.bind('error', (error: any) => {
      console.error('Error en la conexión WebSocket:', error);
    });

    // Verificar estado de conexión
    this.echo.connector.pusher.connection.bind('state_change', (states: any) => {
      console.log('Cambio de estado WebSocket:', states);
    });

    return this.echo.private(channelName);

    // Escuchar evento
    this.channel.listen('.appointment.created', (data: any) => {
      console.log('Evento recibido en el canal privado:', data);
    });

    // Manejar errores de conexión
    this.echo.connector.pusher.connection.bind('error', (error: any) => {
      console.error('Error en la conexión WebSocket:', error);
    });

    // Verificar estado de conexión
    this.echo.connector.pusher.connection.bind('state_change', (states: any) => {
      console.log('Cambio de estado WebSocket:', states);
    });
  }

  disconnect(): void {
    if (this.echo) {
      console.log('Desconectando WebSocket...');
      this.echo.disconnect();
    }
  }
}
