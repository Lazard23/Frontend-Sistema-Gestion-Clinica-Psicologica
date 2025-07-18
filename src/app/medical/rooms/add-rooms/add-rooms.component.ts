import { Component } from '@angular/core';
import { RoomsService } from '../service/rooms.service';

@Component({
  selector: 'app-add-rooms',
  templateUrl: './add-rooms.component.html',
  styleUrls: ['./add-rooms.component.scss']
})
export class AddRoomsComponent {
  name: string = '';
  user_id: Number = 0;
  link: string = '';

  valid_form: boolean = false;
  valid_form_success: boolean = false;
  text_validation: any = null;
  constructor(public roomsService: RoomsService) {}
  ngOnInit(): void {}

  save() {
    this.valid_form = false;
    if (!this.name) {
      this.valid_form = true;
      return;
    }
    let data = {
      name: this.name,
      userId: this.user_id,
      link: this.link
    };
    this.valid_form_success = false;
    this.text_validation = null;
    console.log('La room a registrar es: ', data);
    /*
    this.specialitieService.storeSpecialities(data).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.name = '';
        this.valid_form_success = true;
      }
    });*/
  }
}
