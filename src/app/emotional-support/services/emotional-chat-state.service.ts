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
  private _isBotTyping = new BehaviorSubject<boolean>(false);

  currentStepId$: Observable<number> = this._currentStepId.asObservable();
  chatHistory$: Observable<ChatHistoryItem[]> = this._chatHistory.asObservable();
  isCompleted$: Observable<boolean> = this._isCompleted.asObservable();
  isDrawerOpen$: Observable<boolean> = this._isDrawerOpen.asObservable();
  responses$: Observable<Map<number, any>> = this._responses.asObservable();
  isProcessing$: Observable<boolean> = this._isProcessing.asObservable();
  isBotTyping$: Observable<boolean> = this._isBotTyping.asObservable();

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

  get isBotTyping(): boolean {
    return this._isBotTyping.value;
  }

  constructor() {
    this.loadStateFromStorage();
  }

  openDrawer(): void {
    this._isDrawerOpen.next(true);
    this.saveStateToStorage();
    // Asegurar que el chat esté inicializado al abrir
    this.initializeChatIfNeeded();
  }

  closeDrawer(): void {
    this._isDrawerOpen.next(false);
    this.saveStateToStorage();
  }

  toggleDrawer(): void {
    this._isDrawerOpen.next(!this._isDrawerOpen.value);
    this.saveStateToStorage();
    if (this._isDrawerOpen.value) {
      this.initializeChatIfNeeded();
    }
  }

  startChat(): void {
    this.initializeChatIfNeeded();
  }

  private initializeChatIfNeeded(): void {
    if (this._chatHistory.value.length === 0 && this._currentStepId.value === 1) {
      const firstStep = CHAT_SCRIPT.find(step => step.id === 1);
      if (firstStep && firstStep.type === 'bot-message' && firstStep.message) {
        // Delay inicial de 1 segundo antes de mostrar el primer mensaje
        setTimeout(() => {
          this.addBotMessage(1, firstStep.message!);
          // Avanzar al paso 2 (user-input) después de mostrar el mensaje
          setTimeout(() => {
            this._currentStepId.next(2);
            this.saveStateToStorage();
          }, 500);
        }, 1000);
      }
    }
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
      this.saveStateToStorage();
    } else {
      const nextStep = CHAT_SCRIPT.find(step => step.id === nextStepId);
      
      if (nextStep && nextStep.type === 'bot-message' && nextStep.message) {
        // Mostrar "escribiendo..." por 2-3 segundos antes del mensaje del bot
        this._isBotTyping.next(true);
        
        // Delay aleatorio entre 2 y 3 segundos
        const delay = Math.floor(Math.random() * 1000) + 2000; // 2000-3000ms
        
        setTimeout(() => {
          this._isBotTyping.next(false);
          this._currentStepId.next(nextStepId);
          this.addBotMessage(nextStepId, nextStep.message!);
          
          // Verificar qué viene después del mensaje del bot
          const stepAfterBot = CHAT_SCRIPT.find(step => step.id === nextStep.nextStep);
          
          if (stepAfterBot && stepAfterBot.type === 'bot-message') {
            // Hay otro mensaje del bot, mostrarlo también después de un delay
            setTimeout(() => {
              this._isBotTyping.next(true);
              setTimeout(() => {
                this._isBotTyping.next(false);
                this._currentStepId.next(stepAfterBot.id);
                this.addBotMessage(stepAfterBot.id, stepAfterBot.message!);
                
                // Verificar si después del segundo mensaje viene completed
                const finalStep = CHAT_SCRIPT.find(step => step.id === stepAfterBot.nextStep);
                if (finalStep && finalStep.type === 'completed') {
                  setTimeout(() => {
                    this._isCompleted.next(true);
                    this._currentStepId.next(finalStep.id);
                    this.saveStateToStorage();
                  }, 500);
                } else if (finalStep && (finalStep.type === 'user-input' || finalStep.type === 'user-select')) {
                  // Avanzar al paso de input
                  setTimeout(() => {
                    this._currentStepId.next(finalStep.id);
                    this.saveStateToStorage();
                  }, 500);
                } else {
                  this.saveStateToStorage();
                }
              }, 2000);
            }, 800);
          } else if (stepAfterBot && (stepAfterBot.type === 'user-input' || stepAfterBot.type === 'user-select')) {
            // Avanzar automáticamente al input
            setTimeout(() => {
              this._currentStepId.next(stepAfterBot.id);
              this.saveStateToStorage();
            }, 500);
          } else if (stepAfterBot && stepAfterBot.type === 'completed') {
            // Marcar como completado
            setTimeout(() => {
              this._isCompleted.next(true);
              this._currentStepId.next(stepAfterBot.id);
              this.saveStateToStorage();
            }, 500);
          } else {
            this.saveStateToStorage();
          }
        }, delay);
      } else if (nextStep && (nextStep.type === 'user-input' || nextStep.type === 'user-select')) {
        // Avanzar directamente al input sin delay
        this._currentStepId.next(nextStepId);
        this.saveStateToStorage();
      }
    }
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
    this._isBotTyping.next(false);
    this.clearStorage();

    const firstStep = CHAT_SCRIPT.find(step => step.id === 1);
    if (firstStep && firstStep.type === 'bot-message' && firstStep.message) {
      setTimeout(() => {
        this.addBotMessage(1, firstStep.message!);
        setTimeout(() => {
          this._currentStepId.next(2);
          this.saveStateToStorage();
        }, 500);
      }, 1000);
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
      responses: Array.from(this._responses.value.entries()),
      isBotTyping: this._isBotTyping.value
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
        if (state.chatHistory && state.chatHistory.length > 0) {
          this._chatHistory.next(state.chatHistory);
          
          // FIX: Detectar cuando el mensaje de bienvenida está en historial pero el paso sigue siendo 1
          // Esto ocurre cuando el usuario refresca/cierra antes de que el timeout de 500ms complete
          const firstMessage = state.chatHistory[0];
          if (state.currentStepId === 1 && firstMessage && firstMessage.role === 'bot' && firstMessage.stepId === 1) {
            // El mensaje de bienvenida está mostrado pero el paso no avanzó, avanzar ahora
            this._currentStepId.next(2);
            this.saveStateToStorage();
          }
        } else {
          // Inicializar si no hay historial guardado
          this.initializeChatIfNeeded();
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
        if (state.isBotTyping !== undefined) {
          this._isBotTyping.next(state.isBotTyping);
        }
      } catch (e) {
        console.error('Error loading chat state:', e);
        this.clearStorage();
        this.initializeChatIfNeeded();
      }
    } else {
      // No hay estado guardado, inicializar chat
      this.initializeChatIfNeeded();
    }
  }

  private clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  clearChatAfterSubmission(): void {
    this._currentStepId.next(1);
    this._chatHistory.next([]);
    this._isCompleted.next(false);
    this._responses.next(new Map());
    this._isProcessing.next(false);
    this._isBotTyping.next(false);
    this._isDrawerOpen.next(false);
    this.clearStorage();
  }
}
