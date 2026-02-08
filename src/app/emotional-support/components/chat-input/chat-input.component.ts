import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ChatStep } from '../../models/chat-script.model';

@Component({
  selector: 'app-chat-input',
  templateUrl: './chat-input.component.html',
  styleUrls: ['./chat-input.component.scss']
})
export class ChatInputComponent {
  @Input() step: ChatStep | undefined;
  @Output() submitResponse = new EventEmitter<any>();

  textValue = '';

  onSubmit(): void {
    if (!this.textValue.trim()) return;
    this.submitResponse.emit(this.textValue.trim());
    this.textValue = '';
  }

  onSelectOption(option: { label: string; value: any }): void {
    this.submitResponse.emit(option.value);
  }

  get isTextInput(): boolean {
    return this.step?.type === 'user-input';
  }

  get isSelectInput(): boolean {
    return this.step?.type === 'user-select';
  }

  get inputPlaceholder(): string {
    if (this.step?.inputType === 'text-long') {
      return 'Escribe aquí tu respuesta...';
    }
    return 'Tu respuesta...';
  }
}
