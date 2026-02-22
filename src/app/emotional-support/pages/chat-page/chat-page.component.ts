import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EmotionalChatStateService, ChatHistoryItem } from '../../services/emotional-chat-state.service';
import { EmotionalCheckinService } from '../../services/emotional-checkin.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { ChatStep } from '../../models/chat-script.model';

@Component({
  selector: 'app-chat-page',
  templateUrl: './chat-page.component.html',
  styleUrls: ['./chat-page.component.scss']
})
export class ChatPageComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('audioPlayer') audioPlayer!: ElementRef<HTMLAudioElement>;

  isCompleted = false;
  isProcessing = false;
  currentStepId = 1;
  chatHistory: ChatHistoryItem[] = [];
  currentStep: ChatStep | undefined;
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  progress = computed(() => {
    const d = this.duration();
    return d > 0 ? (this.currentTime() / d) * 100 : 0;
  });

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
        this.currentStep = this.chatStateService.getStep(stepId);
        setTimeout(() => this.scrollToBottom(), 100);
      }),

      this.chatStateService.chatHistory$.subscribe(history => {
        this.chatHistory = history;
        setTimeout(() => this.scrollToBottom(), 100);
      })
    );
    setTimeout(() => {
      this.tryAutoplayAudio();
    }, 500);
  }

  ngAfterViewInit(): void {
    if (this.audioPlayer) {
      const audio = this.audioPlayer.nativeElement;
      if (audio.readyState >= 1) {
        this.duration.set(audio.duration);
      }
      audio.addEventListener('loadedmetadata', () => {
        this.duration.set(audio.duration);
      });
      audio.addEventListener('durationchange', () => {
        this.duration.set(audio.duration);
      });
      audio.addEventListener('timeupdate', () => {
        this.currentTime.set(audio.currentTime);
      });
      audio.addEventListener('ended', () => {
        this.isPlaying.set(false);
        this.currentTime.set(0);
      });
    }
  }

  private tryAutoplayAudio(): void {
    if (this.audioPlayer) {
      const audio = this.audioPlayer.nativeElement;
      audio.play().then(() => {
        this.isPlaying.set(true);
      }).catch(() => {
        this.isPlaying.set(false);
      });
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.audioPlayer) {
      const audio = this.audioPlayer.nativeElement;
      audio.pause();
      audio.currentTime = 0;
      this.isPlaying.set(false);
    }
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

  toggleAudio(): void {
    if (!this.audioPlayer) return;
    const audio = this.audioPlayer.nativeElement;
    if (audio.paused) {
      audio.play();
      this.isPlaying.set(true);
    } else {
      audio.pause();
      this.isPlaying.set(false);
    }
  }

  seekTo(event: MouseEvent): void {
    if (!this.audioPlayer) return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    const audio = this.audioPlayer.nativeElement;
    audio.currentTime = percentage * audio.duration;
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
