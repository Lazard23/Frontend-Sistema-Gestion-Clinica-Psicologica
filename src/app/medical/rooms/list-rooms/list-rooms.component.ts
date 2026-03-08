import { Component } from '@angular/core';

import { RoomsService } from '../service/rooms.service';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-list-rooms',
  templateUrl: './list-rooms.component.html',
  styleUrls: ['./list-rooms.component.scss']
})
export class ListRoomsComponent {
  public roomsList: any = [];
  dataSource!: MatTableDataSource<any>;

  public showFilter = false;
  public searchDataValue = '';
  public lastIndex = 0;
  public pageSize = 10;
  public totalData = 0;
  public skip = 0; //MIN
  public limit: number = this.pageSize; //MAX
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<any> = [];
  public totalPages = 0;

  public rooms_generals: any = [];
  public room_selected: any;
  public user: any;

  constructor(public specialitiesService: RoomsService) {}
  ngOnInit() {
    this.getTableData();
    this.user = this.specialitiesService.authService.user;
  }
  isPermision(permission: string) {
    if (this.user.roles.includes('Super-Admin')) {
      return true;
    }
    if (this.user.permissions.includes(permission)) {
      return true;
    }
    return false;
  }
  private getTableData(): void {
    this.roomsList = [];
    this.serialNumberArray = [];

    this.specialitiesService.listRooms().subscribe((resp: any) => {
      console.log('ROOMS', resp);

      this.totalData = resp.rooms.length;
      this.rooms_generals = resp.rooms;
      this.getTableDataGeneral();
    });
  }

  getTableDataGeneral() {
    this.roomsList = [];
    this.serialNumberArray = [];

    this.rooms_generals.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {
        this.roomsList.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
    this.dataSource = new MatTableDataSource<any>(this.roomsList);
    this.calculateTotalPages(this.totalData, this.pageSize);
  }

  selectSpecialitie(rol: any) {
    this.room_selected = rol;
  }

  deleteRoom() {
    const roomId = this.room_selected.id;
    this.specialitiesService.deactivateRoom(roomId).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.roomsList.findIndex((item: any) => item.id == roomId);
      if (INDEX != -1) {
        this.roomsList[INDEX].is_active = false;

        $('#delete_patient-' + roomId).hide();
        $('#delete_patient-' + roomId).removeClass('show');
        $('.modal-backdrop').remove();
        $('body').removeClass();
        $('body').removeAttr('style');

        this.room_selected = null;
      }
    });
  }

  activateRoom() {
    const roomId = this.room_selected.id;
    this.specialitiesService.activateRoom(roomId).subscribe((resp: any) => {
      console.log(resp);
      let INDEX = this.roomsList.findIndex((item: any) => item.id == roomId);
      if (INDEX != -1) {
        this.roomsList[INDEX].is_active = true;

        $('#activate_room-' + roomId).hide();
        $('#activate_room-' + roomId).removeClass('show');
        $('.modal-backdrop').remove();
        $('body').removeClass();
        $('body').removeAttr('style');

        this.room_selected = null;
      }
    });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: string): void {
    const term = value.trim().toLowerCase();

    const filtered = this.rooms_generals.filter((room: any) => {
      const name = room.name?.toLowerCase() || '';
      const link = room.link?.toLowerCase() || '';
      const userName = room.user?.name?.toLowerCase() || '';
      const userSurname = room.user?.surname?.toLowerCase() || '';
      const email = room.user?.email?.toLowerCase() || '';

      return (
        name.includes(term) ||
        link.includes(term) ||
        userName.includes(term) ||
        userSurname.includes(term) ||
        email.includes(term)
      );
    });

    this.totalData = filtered.length;
    this.calculateTotalPages(this.totalData, this.pageSize);

    // actualiza rooms_generals temporalmente solo con los filtrados
    this.roomsList = [];
    this.serialNumberArray = [];

    filtered.map((res: any, index: number) => {
      const serialNumber = index + 1;
      if (index >= this.skip && serialNumber <= this.limit) {
        this.roomsList.push(res);
        this.serialNumberArray.push(serialNumber);
      }
    });
  }

  public sortData(sort: any) {
    const data = this.roomsList.slice();

    if (!sort.active || sort.direction === '') {
      this.roomsList = data;
    } else {
      this.roomsList = data.sort((a: any, b: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public getMoreData(event: string): void {
    if (event == 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.limit += this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    } else if (event == 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.limit -= this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableDataGeneral();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.skip = this.pageSelection[pageNumber - 1].skip;
    this.limit = this.pageSelection[pageNumber - 1].limit;
    if (pageNumber > this.currentPage) {
      this.pageIndex = pageNumber - 1;
    } else if (pageNumber < this.currentPage) {
      this.pageIndex = pageNumber + 1;
    }
    this.getTableDataGeneral();
  }

  public PageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.searchDataValue = '';
    this.getTableDataGeneral();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 != 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    /* eslint no-var: off */
    for (var i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
      // 1
      // 0 - 10
      // 2
      // 10 - 20
    }
  }
}
