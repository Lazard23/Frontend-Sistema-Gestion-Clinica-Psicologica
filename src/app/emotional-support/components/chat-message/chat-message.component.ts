import { Component, Input } from '@angular/core';
import { ChatHistoryItem } from '../../services/emotional-chat-state.service';

@Component({
  selector: 'app-chat-message',
  templateUrl: './chat-message.component.html',
  styleUrls: ['./chat-message.component.scss']
})
export class ChatMessageComponent {
  @Input() message!: ChatHistoryItem;
  @Input() showAvatar = true;
}
