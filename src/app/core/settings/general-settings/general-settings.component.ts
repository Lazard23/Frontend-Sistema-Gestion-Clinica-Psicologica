import { Component } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
interface data {
  value: string;
}
@Component({
  selector: 'app-general-settings',
  templateUrl: './general-settings.component.html',
  styleUrls: ['./general-settings.component.scss']
})
export class GeneralSettingsComponent {
  public routes = routes;
  public deleteIcon1 = true;
  public deleteIcon2 = true;
  public selectedValue!: string;

  cycleType: string = ''; // EVEN | ODD

  updateCycleSettings(): void {
    if (!this.cycleType) {
      console.log('seleccion un ciclo');
      return;
    }

    console.log('Updating cycle settings:', {
      cycleType: this.cycleType
    });

    // Simulación de éxito
    alert(`Ciclo actualizado a: (${this.cycleType})`);
  }
}
