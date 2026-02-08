import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CHAT_SCRIPT, ChatStep } from '../models/chat-script.model';

export interface ChatHistoryItem {
  stepId: number;
  role: 'bot' | 'user';
  message: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmotionalChatStateService {
  private readonly STORAGE_KEY = 'emotional_chat_state';

  private _currentStepId = new BehaviorSubject<number>(1);
  private _chatHistory = new BehaviorSubject<ChatHistoryItem[]>([]);
  private _isCompleted = new BehaviorSubject<boolean>(false);
  private _isDrawerOpen = new BehaviorSubject<boolean>(false);
  private _responses = new BehaviorSubject<Map<number, any>>(new Map());
  private _isProcessing = new BehaviorSubject<boolean>(false);

  currentStepId$: Observable<number> = this._currentStepId.asObservable();
  chatHistory$: Observable<ChatHistoryItem[]> = this._chatHistory.asObservable();
  isCompleted$: Observable<boolean> = this._isCompleted.asObservable();
  isDrawerOpen$: Observable<boolean> = this._isDrawerOpen.asObservable();
  responses$: Observable<Map<number, any>> = this._responses.asObservable();
  isProcessing$: Observable<boolean> = this._isProcessing.asObservable();

  get currentStep(): ChatStep | undefined {
    return CHAT_SCRIPT.find(step => step.id === this._currentStepId.value);
  }

  get currentStepId(): number {
    return this._currentStepId.value;
  }

  get chatHistory(): ChatHistoryItem[] {
    return this._chatHistory.value;
  }

  get isDrawerOpen(): boolean {
    return this._isDrawerOpen.value;
  }

  get isCompleted(): boolean {
    return this._isCompleted.value;
  }

  constructor() {
    this.loadStateFromStorage();
  }

  openDrawer(): void {
    this._isDrawerOpen.next(true);
    this.saveStateToStorage();
  }

  closeDrawer(): void {
    this._isDrawerOpen.next(false);
    this.saveStateToStorage();
  }

  toggleDrawer(): void {
    this._isDrawerOpen.next(!this._isDrawerOpen.value);
    this.saveStateToStorage();
  }

  addBotMessage(stepId: number, message: string): void {
    const historyItem: ChatHistoryItem = {
      stepId,
      role: 'bot',
      message,
      timestamp: new Date().toISOString()
    };
    this._chatHistory.next([...this._chatHistory.value, historyItem]);
    this.saveStateToStorage();
  }

  addUserResponse(stepId: number, response: any, message: string): void {
    const responses = new Map(this._responses.value);
    responses.set(stepId, response);
    this._responses.next(responses);

    const historyItem: ChatHistoryItem = {
      stepId,
      role: 'user',
      message,
      timestamp: new Date().toISOString()
    };
    this._chatHistory.next([...this._chatHistory.value, historyItem]);
    this.saveStateToStorage();
  }

  advanceToNextStep(): void {
    const currentStep = this.currentStep;
    if (!currentStep) return;

    const nextStepId = currentStep.nextStep;

    if (nextStepId === -1) {
      this._isCompleted.next(true);
    } else {
      this._currentStepId.next(nextStepId);
      const nextStep = CHAT_SCRIPT.find(step => step.id === nextStepId);
      if (nextStep && nextStep.type === 'bot-message' && nextStep.message) {
        this.addBotMessage(nextStepId, nextStep.message);
      }
    }
    this.saveStateToStorage();
  }

  setProcessing(processing: boolean): void {
    this._isProcessing.next(processing);
  }

  resetChat(): void {
    this._currentStepId.next(1);
    this._chatHistory.next([]);
    this._isCompleted.next(false);
    this._responses.next(new Map());
    this._isProcessing.next(false);
    this.clearStorage();

    const firstStep = CHAT_SCRIPT.find(step => step.id === 1);
    if (firstStep && firstStep.message) {
      this.addBotMessage(1, firstStep.message);
    }
  }

  getFormattedChatHistoryForApi(): { role: 'bot' | 'user'; message: string; timestamp: string }[] {
    return this._chatHistory.value.map(item => ({
      role: item.role,
      message: item.message,
      timestamp: item.timestamp
    }));
  }

  private saveStateToStorage(): void {
    const state = {
      currentStepId: this._currentStepId.value,
      chatHistory: this._chatHistory.value,
      isCompleted: this._isCompleted.value,
      isDrawerOpen: this._isDrawerOpen.value,
      responses: Array.from(this._responses.value.entries())
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
  }

  private loadStateFromStorage(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.currentStepId) {
          this._currentStepId.next(state.currentStepId);
        }
        if (state.chatHistory) {
          this._chatHistory.next(state.chatHistory);
        }
        if (state.isCompleted !== undefined) {
          this._isCompleted.next(state.isCompleted);
        }
        if (state.isDrawerOpen !== undefined) {
          this._isDrawerOpen.next(state.isDrawerOpen);
        }
        if (state.responses) {
          this._responses.next(new Map(state.responses));
        }
      } catch (e) {
        console.error('Error loading chat state:', e);
        this.clearStorage();
      }
    } else {
      const firstStep = CHAT_SCRIPT.find(step => step.id === 1);
      if (firstStep && firstStep.message) {
        this.addBotMessage(1, firstStep.message);
      }
    }
  }

  private clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
