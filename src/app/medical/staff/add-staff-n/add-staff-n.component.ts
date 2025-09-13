import { Component, ViewChild } from '@angular/core';
import { StaffService } from '../service/staff.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { NgForm } from '@angular/forms';

// Interface para los miembros de la familia
interface FamilyMember {
  name: string;
  age: number;
  occupation: string;
  relationship: string;
}

@Component({
  selector: 'app-add-staff-n',
  templateUrl: './add-staff-n.component.html',
  styleUrls: ['./add-staff-n.component.scss']
})
export class AddStaffNComponent {
  @ViewChild('patientForm') patientForm!: NgForm;

  public selectedValue: Number = -1;
  public name: string = '';
  public surname: string = '';
  public mobile: string = '';
  public email: string = '';
  public password: string = '';
  public password_confirmation: string = '';

  public birth_date: string = '';
  public gender: number = 1;
  public carnet: string = '';
  public address: string = '';

  public roles: any = [];

   // Variables para grupo familiar
  public familyMembers: FamilyMember[] = [];
  public newFamilyMember: FamilyMember = {
    name: '',
    age: 0,
    occupation: '',
    relationship: ''
  };
  public isAddingMember: boolean = false;
  public editingMemberIndex: number = -1;
  public showFamilySection: boolean = true;

  constructor(public staffService: StaffService, public notificationService: NotificationService) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.staffService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.roles = resp.roles;
    });
  }

  markFormTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control.markAsTouched();
    });
  }

  startAddingMember(): void {
    this.isAddingMember = true;
    this.editingMemberIndex = -1;
    this.resetNewMemberForm();
  }

  cancelAddingMember(): void {
    this.isAddingMember = false;
    this.editingMemberIndex = -1;
    this.resetNewMemberForm();
  }

  resetNewMemberForm(): void {
    this.newFamilyMember = {
      name: '',
      age: 0,
      occupation: '',
      relationship: ''
    };
  }

  validateMemberForm(): boolean {
    if (!this.newFamilyMember.name.trim()) {
      this.notificationService.showWarning('El nombre es obligatorio');
      return false;
    }
    if (this.newFamilyMember.age < 0 || this.newFamilyMember.age > 120) {
      this.notificationService.showWarning('Ingrese una edad válida (0-120 años)');
      return false;
    }
    if (!this.newFamilyMember.occupation.trim()) {
      this.notificationService.showWarning('La ocupación es obligatoria');
      return false;
    }
    return true;
  }

  saveFamilyMember(): void {
    if (!this.validateMemberForm()) {
      return;
    }

    if (this.editingMemberIndex >= 0) {
      // Editando miembro existente
      this.familyMembers[this.editingMemberIndex] = { ...this.newFamilyMember };
      this.notificationService.showSuccess('Miembro familiar actualizado correctamente');
    } else {
      // Agregando nuevo miembro
      this.familyMembers.push({ ...this.newFamilyMember });
      this.notificationService.showSuccess('Miembro familiar agregado correctamente');
    }

    this.cancelAddingMember();
  }

  editFamilyMember(index: number): void {
    this.editingMemberIndex = index;
    this.newFamilyMember = { ...this.familyMembers[index] };
    this.isAddingMember = true;
  }

  deleteFamilyMember(index: number): void {
    if (confirm('¿Está seguro que desea eliminar este miembro familiar?')) {
      this.familyMembers.splice(index, 1);
      this.notificationService.showSuccess('Miembro familiar eliminado correctamente');
    }
  }

  getSaveButtonText(): string {
    return this.editingMemberIndex >= 0 ? 'Actualizar' : 'Agregar';
  }

  getFormTitle(): string {
    return this.editingMemberIndex >= 0 ? 'Editar Miembro Familiar' : 'Agregar Miembro Familiar';
  }

  save() {
    if (this.password !== this.password_confirmation) {
      // Marcar ambos campos como touched para mostrar el error
      this.patientForm.controls['password'].markAsTouched();
      this.patientForm.controls['password_confirmation'].markAsTouched();
      this.scrollToFirstInvalidControl();
      return;
    }   

    if (this.patientForm.invalid) {
      this.markFormTouched(this.patientForm);
      this.scrollToFirstInvalidControl();
      return;
    }
    console.log('Miembros familiares a enviar:', this.familyMembers);

    let formData = new FormData();
    formData.append('name', this.name);
    formData.append('surname', this.surname);
    formData.append('email', this.email);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender + '');
    formData.append('carnet', this.carnet);
    formData.append('address', this.address);
    formData.append('password', this.password);
    formData.append('role_id', this.selectedValue.toString());

    if (this.selectedValue !== 3) {
      formData.append('carnet', '');
    }

    // CAMBIO: Enviar cada miembro familiar como campos separados de FormData
  if (this.familyMembers.length > 0) {
    this.familyMembers.forEach((member, index) => {
      formData.append(`family_members[${index}][name]`, member.name);
      formData.append(`family_members[${index}][age]`, member.age.toString());
      formData.append(`family_members[${index}][occupation]`, member.occupation);
      formData.append(`family_members[${index}][relationship]`, member.relationship || '');
    });
    console.log(`Se agregaron ${this.familyMembers.length} miembros familiares al FormData`);
  }

  // DEBUG: Mostrar todo lo que se está enviando
  console.log('FormData entries:');
  for (let [key, value] of (formData as any).entries()) {
  console.log(key, value);
}

    this.staffService.registerUser(formData).subscribe((resp: any) => {
      console.log('Respuesta del servidor:', resp);

      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha sido registrado correctamente');

        this.resetForm(); // si deseas limpiar el formulario
      }
    });
  }

  resetForm(): void {
    this.patientForm.resetForm();
    this.familyMembers = [];
    this.resetNewMemberForm();
    this.isAddingMember = false;
    this.editingMemberIndex = -1;
  }

  scrollToFirstInvalidControl() {
    const invalidElements = Array.from(
      document.querySelectorAll(
        'input.ng-invalid, select.ng-invalid, textarea.ng-invalid, mat-select.ng-invalid'
      )
    ) as HTMLElement[];

    const firstInvalidElement = invalidElements.find((el) => el.offsetParent !== null); // visible

    if (firstInvalidElement) {
      firstInvalidElement.focus();

      // Para evitar que mat-select o componentes de Material fallen:
      setTimeout(() => {
        firstInvalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }
}
