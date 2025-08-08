import { Component } from '@angular/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import { CalendarAppointmentService } from '../service/calendar-appointment.service';
import allLocales from '@fullcalendar/core/locales-all';
import { AppointmentService } from '../../appointment/service/appointment.service';

@Component({
  selector: 'app-appointment-calendar',
  templateUrl: './appointment-calendar.component.html',
  styleUrls: ['./appointment-calendar.component.scss']
})
export class AppointmentCalendarComponent {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  events: any[] = [];

  public specialities: any = [];
  public specialitie_id = '';
  public search_doctor = '';
  public search_patient = '';

  public selectedAppointment: any = null;
  public isModalOpen = false;

  IS_DOCTOR: boolean = false;
  IS_SUPERADMIN: boolean = false;

  public user: any;
  constructor(
    public appointmentService: AppointmentService,
    public appointmentCalendarService: CalendarAppointmentService
  ) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    // this.data.getEvents().subscribe((events: any) => {
    //   this.events = events;
    //   this.options = { ...this.options, ...{ events: events.data } };
    // });
    this.options = {
      plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
      initialDate: new Date(),
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay'
      },
      initialView: 'dayGridMonth',
      editable: true,
      selectable: true,
      selectMirror: true,
      dayMaxEvents: true,
      events: [{ title: 'Meeting', start: new Date() }],
      locales: allLocales,
      locale: 'es',
      eventClick: this.handleEventClick.bind(this) // 👉 Vinculamos la función del componente
    };
  }

  handleEventClick(arg: any): void {
    const event = arg.event;
    this.selectedAppointment = {
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      ...event.extendedProps
    };
    this.openModal();
  }

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.specialities = resp.specialities;
    });
    this.user = this.appointmentService.authService.user;
    this.IS_DOCTOR = this.user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'));
    this.IS_SUPERADMIN = this.user.roles.includes('Super-Admin');

    this.calendarAppointment();
  }
  calendarAppointment() {
    let data = {
      specialitie_id: this.specialitie_id,
      search_doctor: this.search_doctor,
      search_patient: this.search_patient
    };

    this.appointmentCalendarService.calendarAppointment(data).subscribe((resp: any) => {
      const coloredEvents = resp.appointments.map((appointment: any) => {
        let color = '';
        switch (appointment.status) {
          case 1: // Pendiente
            color = '#f9d162'; // amarillo elegante
            break;
          case 2: // Atendido
            color = '#6abf69'; // verde elegante
            break;
          case 0: // Cancelada
            color = '#e74c3c'; // rojo elegante
            break;
          default:
            color = '#bdc3c7'; // gris suave
        }

        return {
          ...appointment,
          backgroundColor: color,
          borderColor: color,
          textColor: '#fff' // blanco para que resalte
        };
      });

      this.options = {
        ...this.options,
        events: coloredEvents
      };
    });
  }

  searchData() {
    this.calendarAppointment();
  }

  closeModal(): void {
    this.isModalOpen = false;
    document.body.style.overflow = 'auto'; // Restaurar scroll
  }

  openModal(): void {
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden'; // Congelar scroll de fondo
  }
}
