import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EmotionalChatStateService, ChatHistoryItem } from '../../services/emotional-chat-state.service';
import { EmotionalCheckinService } from '../../services/emotional-checkin.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { CHAT_SCRIPT } from '../../models/chat-script.model';

@Component({
  selector: 'app-chat-page',
  templateUrl: './chat-page.component.html',
  styleUrls: ['./chat-page.component.scss']
})
export class ChatPageComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  isCompleted = false;
  isProcessing = false;
  currentStepId = 1;
  chatHistory: ChatHistoryItem[] = [];
  currentStep = CHAT_SCRIPT.find(step => step.id === 1);

  private subscriptions: Subscription[] = [];

  constructor(
    private router: Router,
    private chatStateService: EmotionalChatStateService,
    private checkinService: EmotionalCheckinService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.chatStateService.startChat();

    this.subscriptions.push(
      this.chatStateService.isCompleted$.subscribe(isCompleted => {
        this.isCompleted = isCompleted;
        if (isCompleted) {
          this.submitCheckin();
        }
      }),

      this.chatStateService.isProcessing$.subscribe(isProcessing => {
        this.isProcessing = isProcessing;
      }),

      this.chatStateService.currentStepId$.subscribe(stepId => {
        this.currentStepId = stepId;
        this.currentStep = CHAT_SCRIPT.find(step => step.id === stepId);
        setTimeout(() => this.scrollToBottom(), 100);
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

  goBack(): void {
    this.chatStateService.resetChat();
    this.router.navigate(['/emotional-checkins']);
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
        setTimeout(() => {
          this.router.navigate(['/emotional-checkins']);
        }, 2000);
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
