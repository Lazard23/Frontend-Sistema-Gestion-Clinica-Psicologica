import { Component } from '@angular/core';
import { RoomsService } from '../service/rooms.service';
import { ValidationService } from 'src/app/shared/services/validation.service';

@Component({
  selector: 'app-add-rooms',
  templateUrl: './add-rooms.component.html',
  styleUrls: ['./add-rooms.component.scss']
})
export class AddRoomsComponent {
  name: string = '';
  userId: any = null;
  link: string = '';

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;

  psychologistsList: any[] = [];

  // Constantes de validación
  private readonly MAX_ROOM_NAME_LENGTH = 100;

  constructor(
    public roomsService: RoomsService,
    public validationService: ValidationService
  ) {}
  ngOnInit(): void {
    this.roomsService.listDoctors().subscribe((resp: any) => {
      this.psychologistsList = resp.users.data; // ajusta según la estructura real
      console.log('RESPUESTA USUARIOS', resp.users);

      if (this.psychologistsList.length <= 0) {
        this.text_validation = 'No hay usuarios psicologos';
      }
    });
  }

  save() {
    this.valid_form = false;
    if (!this.name || !this.userId || !this.link) {
      this.text_validation = 'Ingrese un nombre, encargado y link para agregar la sala.';
      return;
    }

    // Validación de longitud del nombre
    const nameValidation = this.validationService.validateTextField(this.name, {
      fieldName: 'nombre de sala',
      required: true,
      maxLength: this.MAX_ROOM_NAME_LENGTH
    });
    if (!nameValidation.isValid) {
      this.text_validation = nameValidation.errorMessage;
      return;
    }

    // Validación estricta de URL
    if (!this.validationService.isValidUrl(this.link)) {
      this.text_validation = this.validationService.getUrlErrorMessage(this.link);
      return;
    }

    let data = {
      name: this.name,
      user_id: this.userId,
      link: this.link
    };
    this.valid_form_success = false;
    this.text_validation = null;
    console.log('La room a registrar es: ', data);

    this.roomsService.storeRoom(data).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.name = '';
        this.link = '';
        this.userId = null;
        this.valid_form_success = true;
      }
    });
  }
}
