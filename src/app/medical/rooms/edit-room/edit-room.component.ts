import { Component } from '@angular/core';
import { SpecialitieService } from '../../specialitie/service/specialitie.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-room',
  templateUrl: './edit-room.component.html',
  styleUrls: ['./edit-room.component.scss']
})
export class EditRoomComponent {
  room_id: any;
  constructor(public specialitieService: SpecialitieService, public activedRoute: ActivatedRoute) {}

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.room_id = resp.id;
    });
  }
}
