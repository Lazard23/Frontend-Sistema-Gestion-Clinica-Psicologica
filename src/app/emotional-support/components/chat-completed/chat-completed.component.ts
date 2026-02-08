import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-chat-completed',
  templateUrl: './chat-completed.component.html',
  styleUrls: ['./chat-completed.component.scss']
})
export class ChatCompletedComponent {
  @Output() restartChat = new EventEmitter<void>();

  onRestart(): void {
    this.restartChat.emit();
  }
}
