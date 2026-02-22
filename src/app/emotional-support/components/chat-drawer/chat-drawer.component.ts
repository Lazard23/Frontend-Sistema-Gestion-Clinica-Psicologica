import { Component, OnInit, OnDestroy, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { EmotionalChatStateService, ChatHistoryItem } from '../../services/emotional-chat-state.service';
import { EmotionalCheckinService } from '../../services/emotional-checkin.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { ChatStep } from '../../models/chat-script.model';

@Component({
  selector: 'app-chat-drawer',
  templateUrl: './chat-drawer.component.html',
  styleUrls: ['./chat-drawer.component.scss']
})
export class ChatDrawerComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  isOpen = false;
  isCompleted = false;
  isProcessing = false;
  isBotTyping = false;
  currentStepId = 1;
  chatHistory: ChatHistoryItem[] = [];
  currentStep: ChatStep | undefined = undefined;

  private subscriptions: Subscription[] = [];

  constructor(
    private chatStateService: EmotionalChatStateService,
    private checkinService: EmotionalCheckinService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subscriptions.push(
      this.chatStateService.isDrawerOpen$.subscribe(isOpen => {
        this.isOpen = isOpen;
        if (isOpen) {
          setTimeout(() => this.scrollToBottom(), 100);
        }
      }),

      this.chatStateService.isCompleted$.subscribe(isCompleted => {
        this.isCompleted = isCompleted;
        if (isCompleted) {
          this.submitCheckin();
        }
      }),

      this.chatStateService.isProcessing$.subscribe(isProcessing => {
        this.isProcessing = isProcessing;
      }),

      this.chatStateService.isBotTyping$.subscribe(isBotTyping => {
        this.isBotTyping = isBotTyping;
        this.cdr.markForCheck();
        if (isBotTyping) {
          setTimeout(() => this.scrollToBottom(), 100);
        }
      }),

      this.chatStateService.currentStepId$.subscribe(stepId => {
        this.currentStepId = stepId;
        this.cdr.markForCheck();
        setTimeout(() => this.scrollToBottom(), 100);
      }),

      this.chatStateService.currentStep$.subscribe(step => {
        this.currentStep = step;
        this.cdr.markForCheck();
      }),

      this.chatStateService.chatHistory$.subscribe(history => {
        this.chatHistory = history;
        setTimeout(() => this.scrollToBottom(), 100);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  closeDrawer(): void {
    this.chatStateService.closeDrawer();
  }

  onUserResponse(response: any): void {
    const messageText = this.formatResponseToText(response);
    this.chatStateService.addUserResponse(this.currentStepId, response, messageText);
    this.chatStateService.advanceToNextStep();
  }

  resetChat(): void {
    this.chatStateService.resetChat();
  }

  private formatResponseToText(response: any): string {
    if (typeof response === 'boolean') {
      return response ? 'Sí' : 'No';
    }
    return String(response);
  }

  private submitCheckin(): void {
    this.chatStateService.setProcessing(true);
    const chatHistory = this.chatStateService.getFormattedChatHistoryForApi();

    this.checkinService.createCheckin(chatHistory).subscribe({
      next: (response) => {
        this.chatStateService.setProcessing(false);
        this.notificationService.showSuccess(
          'Check-in registrado exitosamente. El análisis está en proceso.'
        );
        this.chatStateService.clearChatAfterSubmission();
      },
      error: (error) => {
        this.chatStateService.setProcessing(false);
        this.notificationService.showError(
          'Error al guardar el check-in. Por favor intente nuevamente.'
        );
        console.error('Error submitting checkin:', error);
      }
    });
  }

  private scrollToBottom(): void {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }

  get showInput(): boolean {
    return !!this.currentStep && 
           (this.currentStep.type === 'user-input' || this.currentStep.type === 'user-select') &&
           !this.isCompleted;
  }
}
