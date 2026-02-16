import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StaffService } from '../service/staff.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { NgForm } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../components/confirm-dialog/confirm-dialog.component';
import { ValidationService } from 'src/app/shared/services/validation.service';

// Interface para los miembros de la familia
interface FamilyMember {
  id?: number;
  name: string;
  age: number;
  occupation: string;
  relationship: string;
}

@Component({
  selector: 'app-edit-staff-n',
  templateUrl: './edit-staff-n.component.html',
  styleUrls: ['./edit-staff-n.component.scss']
})
export class EditStaffNComponent {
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
  public address: string = '';
  public carnet: string = '';

  public roles: any = [];

  public staff_id: any;
  public staff_selected: any;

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

  // Constantes de validación para grupo familiar
  private readonly MAX_FAMILY_MEMBER_NAME_LENGTH = 100;
  private readonly MAX_FAMILY_MEMBER_OCCUPATION_LENGTH = 100;

  // Constantes de validación para campos principales
  private readonly MAX_NAME_LENGTH = 100;
  private readonly MAX_SURNAME_LENGTH = 100;
  private readonly MAX_ADDRESS_LENGTH = 200;
  private readonly MAX_CARNET_LENGTH = 10;

  constructor(
    public staffService: StaffService,
    public activedRoute: ActivatedRoute,
    public notificationService: NotificationService,
    private dialog: MatDialog,
    private validationService: ValidationService
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      this.staff_id = resp.id;
    });

    this.staffService.showUser(this.staff_id).subscribe((resp: any) => {
      this.staff_selected = resp.user;

      this.selectedValue = this.staff_selected.role.id;
      this.name = this.staff_selected.name;
      this.surname = this.staff_selected.surname;
      this.mobile = this.staff_selected.mobile;
      this.email = this.staff_selected.email;
      this.birth_date = new Date(this.staff_selected.birth_date).toISOString();
      this.gender = this.staff_selected.gender;
      this.address = this.staff_selected.address;
      this.carnet = this.staff_selected.carnet;

      // Cargar miembros familiares existentes
      if (this.staff_selected.family_members && this.staff_selected.family_members.length > 0) {
        this.familyMembers = this.staff_selected.family_members.map((member: any) => ({
          id: member.id,
          name: member.name,
          age: member.age,
          occupation: member.occupation,
          relationship: member.relationship || ''
        }));
      }
    });

    this.staffService.listConfig().subscribe((resp: any) => {
      this.roles = resp.roles;
    });
  }

  markFormTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control.markAsTouched();
    });
  }

  // ========== MÉTODOS PARA GRUPO FAMILIAR ==========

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

    const textPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!this.newFamilyMember.name.trim()) {
      this.notificationService.showWarning('El nombre es obligatorio');
      return false;
    }

    if (!textPattern.test(this.newFamilyMember.name)) {
      this.notificationService.showWarning('El nombre solo puede contener letras y espacios');
      return false;
    }

    // Validar longitud máxima del nombre
    const nameValidation = this.validationService.validateTextField(this.newFamilyMember.name, {
      fieldName: 'nombre del familiar',
      maxLength: this.MAX_FAMILY_MEMBER_NAME_LENGTH
    });
    if (!nameValidation.isValid) {
      this.notificationService.showWarning(nameValidation.errorMessage!);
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

    if (!textPattern.test(this.newFamilyMember.occupation)) {
      this.notificationService.showWarning('La ocupación solo puede contener letras y espacios');
      return false;
    }

    // Validar longitud máxima de la ocupación
    const occupationValidation = this.validationService.validateTextField(this.newFamilyMember.occupation, {
      fieldName: 'ocupación del familiar',
      maxLength: this.MAX_FAMILY_MEMBER_OCCUPATION_LENGTH
    });
    if (!occupationValidation.isValid) {
      this.notificationService.showWarning(occupationValidation.errorMessage!);
      return false;
    }

    const uniqueRelationships = ['Padre', 'Madre', 'Cónyuge'];
    const currentRelationship = this.newFamilyMember.relationship;

    // Si el parentesco seleccionado es uno de los restringidos
    if (uniqueRelationships.includes(currentRelationship)) {
      
      // Buscamos si ya existe alguien con ese parentesco
      const duplicateExists = this.familyMembers.some((member, index) => {
        if (this.editingMemberIndex >= 0 && index === this.editingMemberIndex) {
          return false;
        }
        // Comparamos el parentesco
        return member.relationship === currentRelationship;
      });

      if (duplicateExists) {
        this.notificationService.showWarning(`Ya existe un familiar registrado como ${currentRelationship}. Solo se permite uno.`);
        return false;
      }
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

  async deleteFamilyMember(index: number): Promise<void> {
  const memberName = this.familyMembers[index].name;
  const confirmMessage = `¿Está seguro que desea eliminar a "${memberName}" de la lista de miembros familiares?`;

  // Mostrar modal de confirmación
  const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    width: '400px',
    data: { 
      message: confirmMessage,
      title: 'Confirmar eliminación'
    },
    panelClass: 'custom-confirm-dialog'
  });

  const result = await dialogRef.afterClosed().toPromise();

  if (result) {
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

  async save() {
    // Verificar si las contraseñas coinciden
    if (this.password && this.password !== this.password_confirmation) {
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

    // Validar longitud de campos de texto
    const nameValidation = this.validationService.validateTextField(this.name, {
      fieldName: 'nombre',
      required: true,
      maxLength: this.MAX_NAME_LENGTH
    });
    if (!nameValidation.isValid) {
      this.notificationService.showWarning(nameValidation.errorMessage!);
      return;
    }

    const surnameValidation = this.validationService.validateTextField(this.surname, {
      fieldName: 'apellido',
      required: true,
      maxLength: this.MAX_SURNAME_LENGTH
    });
    if (!surnameValidation.isValid) {
      this.notificationService.showWarning(surnameValidation.errorMessage!);
      return;
    }

    if (this.address) {
      const addressValidation = this.validationService.validateTextField(this.address, {
        fieldName: 'dirección',
        maxLength: this.MAX_ADDRESS_LENGTH
      });
      if (!addressValidation.isValid) {
        this.notificationService.showWarning(addressValidation.errorMessage!);
        return;
      }
    }

    if (this.carnet) {
      const carnetValidation = this.validationService.validateTextField(this.carnet, {
        fieldName: 'carnet',
        maxLength: this.MAX_CARNET_LENGTH
      });
      if (!carnetValidation.isValid) {
        this.notificationService.showWarning(carnetValidation.errorMessage!);
        return;
      }
    }

    const selectedRole = this.roles.find((role: any) => role.id === this.selectedValue);
  const roleName = selectedRole ? selectedRole.name : 'Rol desconocido';
  const familyMembersCount = this.familyMembers.length;

  let confirmMessage = `¿Está seguro que desea actualizar al paciente ${this.name} ${this.surname} con el rol de ${roleName}?`;

  if (familyMembersCount > 0) {
    confirmMessage += `\n\nSe actualizarán ${familyMembersCount} miembro(s) familiar(es).`;
  }

  const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    width: '450px',
    data: { 
      message: confirmMessage,
      title: 'Confirmar actualización de paciente'
    },
    panelClass: 'custom-confirm-dialog'
  });

  const result = await dialogRef.afterClosed().toPromise();

  if (!result) {
    return;
  }

  // Si confirma, procede con la actualización
  this.updatePatient();
}

  private updatePatient(): void {
    let formData = new FormData();
    formData.append('name', this.name);
    formData.append('surname', this.surname);
    formData.append('email', this.email);
    formData.append('carnet', this.carnet);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender + '');
    if (this.address) formData.append('address', this.address);
    if (this.password) formData.append('password', this.password);
    formData.append('role_id', this.selectedValue.toString());

    if (this.selectedValue !== 3) {
      formData.append('carnet', '');
    }

    // Enviar cada miembro familiar como campos separados de FormData
    if (this.familyMembers.length > 0) {
      this.familyMembers.forEach((member, index) => {
        formData.append(`family_members[${index}][name]`, member.name);
        formData.append(`family_members[${index}][age]`, member.age.toString());
        formData.append(`family_members[${index}][occupation]`, member.occupation);
        formData.append(`family_members[${index}][relationship]`, member.relationship || '');
      });
    }

    this.staffService.updateUser(this.staff_id, formData).subscribe((resp: any) => {
      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha sido actualizado correctamente');
      }
    });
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
