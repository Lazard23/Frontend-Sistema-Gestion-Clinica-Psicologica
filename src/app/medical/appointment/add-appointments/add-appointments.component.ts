import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { ActivatedRoute } from '@angular/router';
import { StaffService } from '../../staff/service/staff.service';

@Component({
  selector: 'app-add-appointments',
  templateUrl: './add-appointments.component.html',
  styleUrls: ['./add-appointments.component.scss']
})
export class AddAppointmentsComponent {
  hours: any = [];
  specialities: any = [];
  date_appointment: any;
  hour: any;
  specialitie_id: any;

  name: string = '';
  surname: string = '';
  mobile: string = '';
  student_id: string = '';
  email: string = '';
  carnet: string = '';

  //select
  patients: any[] = []; // aquí estarán los pacientes para el select

  //
  currentDateTime: string = '';
  degreePrograms: any = [];
  user: any;

  appointment_modality: number = 1;
  modality: number = 1;
  degree_program_id: any = null;
  direction: string = '';
  actual_subject: any = null;
  subjects: Array<any> = [];

  //
  patient_id_to_seacrh: Number = -1;
  patient_id_to_insert: string = '';

  last_user_subjects: Array<any> = [];

  IS_DOCTOR: boolean = false;
  DOCTORS: any = [];
  DOCTOR_SELECTED: any;
  selected_segment_hour: any;

  room_doctor_name: string = '';

  subjectsAvailable: any[] = []; // Materias que llegan del backend

  public text_validation: string = '';

  //parametros
  patient_id?: number;
  PATIENT_IS_STUDENT: boolean = false;

  constructor(
    public appointmentService: AppointmentService,
    public authService: AuthService,
    private notification: NotificationService,
    private staffService: StaffService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.user = this.authService.user;
    this.setCurrentDateTime(); // Se ejecuta solo una vez al iniciar

    console.log('USUARIO LOGEADO', this.user);

    if (
      this.user.roles.includes('Super-Admin') ||
      this.user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'))
    ) {
      this.IS_DOCTOR = true;

      this.staffService.listUsers().subscribe({
        next: (resp: any) => {
          console.log('BUSCARR p', resp);
          // Ajusta según cómo viene tu backend:
          this.patients = resp.users?.data || [];
        },
        error: (err) => console.error('Error cargando pacientes', err)
      });
    } else if (this.user.roles.some((r: string) => r.toLocaleLowerCase().includes('estudiante'))) {
      this.PATIENT_IS_STUDENT = true;
    }
    //Initial data for selects
    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;
    });
    this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
      this.degreePrograms = resp.degreePrograms;
      console.log('Las carreras son: ', this.degreePrograms);
    });

    // Obtener patient_id si existe
    this.route.queryParams.subscribe((params) => {
      if (params['patient_id']) {
        this.patient_id_to_seacrh = params['patient_id'];
        this.setPatientData(this.patient_id_to_seacrh);
      } else if (!this.IS_DOCTOR) {
        this.setPatientData(this.user.id);
      }
    });
  }

  setCurrentDateTime(): void {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    this.currentDateTime = now.toLocaleString('es-SV', options); // Ej: 18/07/2025, 09:25 a. m.
  }

  setPatientData(patient_id: Number): void {
    if (!patient_id) {
      this.text_validation = 'Ingrese un carnet del estudiante';
      return;
    }

    this.patient_id_to_seacrh = patient_id;
    console.log('patient_id', patient_id);

    this.appointmentService.listSubjects(patient_id).subscribe(
      (resp: any) => {
        // Limpiar datos antes de cargar nuevos
        this.subjects = [];
        this.degree_program_id = 1;
        this.modality = 1;
        this.name = '';
        this.surname = '';
        this.text_validation = ''; // Limpiar mensajes anteriores

        console.log('MATERIAS', resp);

        if (resp.message) {
          this.text_validation = 'No hay usuarios con ese carnet';
          this.clearAll();
          return;
        }

        this.PATIENT_IS_STUDENT = !!resp.is_student;

        if (!this.PATIENT_IS_STUDENT) {
          console.log('El usuario no es estudiante');
        }

        if (resp.is_student && (!resp.subjects || resp.subjects.length === 0)) {
          this.text_validation = 'El estudiante no tiene materias registradas';
          return;
        }
        // Cargar nuevas materias

        resp.subjects.map((s: any) => {
          this.last_user_subjects.push(s);
          this.subjects.push(s);
        });

        this.degree_program_id = resp.subjects[0]?.degree_programs_id || null;
        this.onDegreeProgramChange();

        this.modality = resp.subjects[0]?.modality_id || null;

        // Datos del estudiante
        this.patient_id_to_insert = resp.user.id;
        this.name = resp.user.name;
        this.surname = resp.user.surname;
        this.carnet = resp.user.carnet;
        this.mobile = resp.user.mobile;
        this.email = resp.user.email;
        this.direction = resp.user.address;

        console.log('a actualizar es: ', this.patient_id_to_insert);
      },
      (error) => {
        this.text_validation = 'Ocurrió un error al buscar usuario con el id proporcionado.';

        this, this.clearAll();

        // Mensaje específico si no es estudiante
      }
    );
  }

  onDegreeProgramChange(): void {
    if (!this.degree_program_id) {
      this.subjectsAvailable = [];
      return;
    }

    //Traer materias de carrera
    this.appointmentService
      .listSubjectsByDegreeProgram(this.degree_program_id)
      .subscribe((resp: any) => {
        this.subjectsAvailable = resp.subjects || [];
      });
  }

  addSubject(): void {
    const subject = this.actual_subject;
    console.log('actual subject', subject);
    const exists = this.subjects.some((s) => s.code === subject.code);

    if (subject && this.subjects.length < 5 && !exists) {
      this.subjects.push(subject);
      this.actual_subject = '';
    }
  }

  removeSubject(index: number): void {
    this.subjects.splice(index, 1);
  }

  save() {
    if (!this.DOCTOR_SELECTED) {
      this.notification.showWarning('Debe seleccionar un doctor.');
      return;
    }

    if (!this.selected_segment_hour) {
      this.notification.showWarning('Debe seleccionar una fecha de la cita.');
      return;
    }

    if (!this.specialitie_id) {
      this.notification.showWarning('Debe seleccionar una especialidad.');
      return;
    }

    if (!this.patient_id_to_insert) {
      this.notification.showError('Debe asociar un paciente a la cita.');
      return;
    }

    // Datos generales
    let data: any = {
      doctor_id: this.DOCTOR_SELECTED.doctor.id,
      patient_id: this.patient_id_to_insert,
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour.id,
      modality_id: this.appointment_modality
    };

    // Solo si el paciente es estudiante
    if (this.PATIENT_IS_STUDENT) {
      if (!this.modality) {
        this.notification.showWarning('Debe seleccionar la modalidad de estudio.');
        return;
      }

      if (!this.degree_program_id || this.degree_program_id === 0) {
        this.notification.showWarning('Debe seleccionar una carrera/un programa.');
        return;
      }

      if (!this.subjects.length) {
        this.notification.showWarning('Debe ingresar al menos una materia que esté cursando.');
        return;
      }

      data = {
        ...data,
        modality: this.modality,
        degree_program_id: this.degree_program_id,
        subjects: this.subjects,
        subjects_are_different: this.codesAreDifferent(this.last_user_subjects, this.subjects)
      };
    }

    console.log('LA CITA SE AREGARA CON: ', data);

    this.appointmentService.registerAppointment(data).subscribe(
      (resp: any) => {
        console.log(resp);
        this.notification.showSuccess('LA CITA MEDICA SE REGISTRO CON EXITO');
      },
      (error: any) => {
        console.log('Error al registrar la cita:', error);
        this.notification.showError(
          'Error al registrar la cita. Verifica que no hayas llevado ya esas materias.'
        );
      }
    );
  }

  filtro() {
    this.text_validation = ''; // Limpiar mensajes previos

    // Validaciones previas antes de hacer la petición
    if (!this.date_appointment || !this.hour || !this.specialitie_id) {
      this.text_validation =
        'Debe seleccionar fecha, hora y especialidad para buscar disponibilidad.';
      return;
    }

    const data = {
      date_appointment: this.date_appointment,
      hour: this.hour,
      specialitie_id: this.specialitie_id
    };

    console.log('se envia:', data);
    this.appointmentService.listFilter(data).subscribe(
      (resp: any) => {
        console.log(resp);

        if (!resp.doctors || resp.doctors.length === 0) {
          this.DOCTORS = []; // Limpiar listado
          this.DOCTOR_SELECTED = null;
          this.text_validation = 'No hay horarios disponibles para esa fecha y hora.';
          return;
        }

        // Si hay resultados
        console.log('DOCTORES GET', resp.doctors);
        this.text_validation = '';
        this.DOCTORS = resp.doctors;
      },
      (error) => {
        console.error('Error al filtrar doctores:', error);
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
      }
    );
  }
  countDisponibilidad(DOCTOR: any) {
    let SEGMENTS = [];
    SEGMENTS = DOCTOR.segments.filter((item: any) => !item.is_appointment);
    return SEGMENTS.length;
  }

  showSegment(DOCTOR: any) {
    this.DOCTOR_SELECTED = DOCTOR;
  }

  selectSegment(SEGMENT: any) {
    this.selected_segment_hour = SEGMENT;
  }

  filterPatient() {
    this.appointmentService.listPatient(this.student_id + '').subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.name = '';
        this.surname = '';
        this.mobile = '';
        this.student_id = '';
      } else {
        this.name = resp.name;
        this.surname = resp.surname;
        this.mobile = resp.mobile;
        this.student_id = resp.n_document;
      }
    });
  }

  public codesAreDifferent(arr1: any[], arr2: any[]): boolean {
    const codes1 = arr1.map((item) => item.code).sort();
    const codes2 = arr2.map((item) => item.code).sort();

    // Si tienen diferente cantidad de códigos, son distintos
    if (codes1.length !== codes2.length) return true;

    // Si al menos uno difiere, son distintos
    return codes1.some((code, index) => code !== codes2[index]);
  }

  onPatientSelected(event: any) {
    const selectedId = this.patient_id_to_insert;
    const selectedPatient = this.patients.find((p) => p.id === selectedId);

    if (selectedPatient) {
      console.log('selected', selectedPatient.role);

      this.patient_id_to_seacrh = selectedPatient.id;

      console.log('Paciente seleccionado:', selectedPatient);
    }
  }

  clearAll(): void {
    // datos personales
    this.name = '';
    this.surname = '';
    this.mobile = '';
    this.student_id = '';
    this.email = '';

    // datos académicos
    this.degree_program_id = null;
    this.direction = '';
    this.actual_subject = null;
    this.subjects = [];
    this.last_user_subjects = [];

    // IDs de paciente
    this.patient_id_to_insert = '';

    this.modality = 1;
  }
}
