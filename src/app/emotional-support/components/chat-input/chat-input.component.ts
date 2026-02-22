import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ChatStep } from '../../models/chat-script.model';

@Component({
  selector: 'app-chat-input',
  templateUrl: './chat-input.component.html',
  styleUrls: ['./chat-input.component.scss']
})
export class ChatInputComponent {
  step: ChatStep | undefined;
  @Input('step') 
  set stepInput(value: ChatStep | undefined) {
    this.step = value;
    this.selectedOption = null; // Reset selection when step changes
    this.textValue = '';
  }
  
  @Output() submitResponse = new EventEmitter<any>();

  textValue = '';
  selectedOption: any = null;

  onSubmit(): void {
    if (!this.textValue.trim()) return;
    this.submitResponse.emit(this.textValue.trim());
    this.textValue = '';
  }

  onSelectOption(option: { label: string; value: any }): void {
    this.submitResponse.emit(option.value);
  }

  onDropdownSubmit(): void {
    if (!this.selectedOption) return;
    this.submitResponse.emit(this.selectedOption);
    this.selectedOption = null;
  }

  get isTextInput(): boolean {
    return this.step?.type === 'user-input' && this.step?.inputType !== 'select-dropdown';
  }

  get isSelectInput(): boolean {
    return this.step?.type === 'user-select';
  }

  get isSelectDropdown(): boolean {
    return this.step?.inputType === 'select-dropdown';
  }

  get inputPlaceholder(): string {
    if (this.step?.inputType === 'text-long') {
      return 'Escribe aquí tu respuesta...';
    }
    return 'Tu respuesta...';
  }

  onEnterPress(event: Event): void {
    const e = event as KeyboardEvent;
    // Si presiona Shift + Enter, deja que haga salto de línea
    if (e.shiftKey) {
      return;
    }
    // Si solo presiona Enter, envía el mensaje
    e.preventDefault();
    this.onSubmit();
  }
}
