import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { getChatScript, ChatStep } from '../models/chat-script.model';
import { AppointmentService } from '../../medical/appointment/service/appointment.service';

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
  private _script = new BehaviorSubject<ChatStep[]>([]);
  private _currentStep = new BehaviorSubject<ChatStep | undefined>(undefined);

  currentStepId$: Observable<number> = this._currentStepId.asObservable();
  chatHistory$: Observable<ChatHistoryItem[]> = this._chatHistory.asObservable();
  isCompleted$: Observable<boolean> = this._isCompleted.asObservable();
  isDrawerOpen$: Observable<boolean> = this._isDrawerOpen.asObservable();
  responses$: Observable<Map<number, any>> = this._responses.asObservable();
  isProcessing$: Observable<boolean> = this._isProcessing.asObservable();
  isBotTyping$: Observable<boolean> = this._isBotTyping.asObservable();
  script$: Observable<ChatStep[]> = this._script.asObservable();
  currentStep$: Observable<ChatStep | undefined> = this._currentStep.asObservable();

  get currentStep(): ChatStep | undefined {
    return this._script.value.find((step: ChatStep) => step.id === this._currentStepId.value);
  }

  getStep(id: number): ChatStep | undefined {
    return this._script.value.find((step: ChatStep) => step.id === id);
  }

  get currentStepId(): number {
    return this._currentStepId.value;
  }

  private updateCurrentStep(): void {
    const step = this._script.value.find((s: ChatStep) => s.id === this._currentStepId.value);
    this._currentStep.next(step);
  }

  get script(): ChatStep[] {
    return this._script.value;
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

  constructor(private appointmentService: AppointmentService) {
    this.initializeScript();
  }

  private initializeScript(): void {
    this.appointmentService.listDegreePrograms().subscribe({
      next: (resp: any) => {
        const majors = resp.degreePrograms || [];
        this._script.next(getChatScript(majors));
        this.updateCurrentStep();
        this.loadStateFromStorage();
      },
      error: (err) => {
        console.error('Error loading majors for chat:', err);
        this._script.next(getChatScript([])); // Fallback with empty majors
        this.updateCurrentStep();
        this.loadStateFromStorage();
      }
    });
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
      const firstStep = this._script.value.find((step: ChatStep) => step.id === 1);
      if (firstStep && firstStep.type === 'bot-message') {
        // Delay inicial de 1 segundo antes de mostrar el primer mensaje
        setTimeout(() => {
          this.addBotMessage(1, firstStep.message || '');
          this.advanceToNextStep();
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
      const nextStep = this._script.value.find((step: ChatStep) => step.id === nextStepId);
      
      if (!nextStep) return;

      if (nextStep.type === 'bot-message' && nextStep.message) {
        // Mostrar "escribiendo..." por 1.5-2.5 segundos antes del mensaje del bot
        this._isBotTyping.next(true);
        
        // Delay aleatorio entre 1.5 y 2.5 segundos
        const delay = Math.floor(Math.random() * 1000) + 1500; 
        
        setTimeout(() => {
          this._isBotTyping.next(false);
          this._currentStepId.next(nextStepId);
          this.updateCurrentStep();
          this.addBotMessage(nextStepId, nextStep.message!);
          
          // Llamada recursiva para el siguiente paso (por si hay más bot-messages o es un user-input)
          this.advanceToNextStep();
        }, delay);
      } else {
        // Para user-input, user-select o completed, avanzamos directamente
        this._currentStepId.next(nextStepId);
        this.updateCurrentStep();
        this.saveStateToStorage();

        if (nextStep.type === 'completed') {
          this._isCompleted.next(true);
          this.saveStateToStorage();
        }
      }
    }
  }


  setProcessing(processing: boolean): void {
    this._isProcessing.next(processing);
  }

  resetChat(): void {
    this._currentStepId.next(1);
    this.updateCurrentStep();
    this._chatHistory.next([]);
    this._isCompleted.next(false);
    this._responses.next(new Map());
    this._isProcessing.next(false);
    this._isBotTyping.next(false);
    this.clearStorage();

    this.initializeChatIfNeeded();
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
          this.updateCurrentStep();
        }
        if (state.chatHistory && state.chatHistory.length > 0) {
          this._chatHistory.next(state.chatHistory);
          
          // FIX: Detectar cuando el mensaje de bienvenida está en historial pero el paso sigue siendo 1
          // Esto ocurre cuando el usuario refresca/cierra antes de que el timeout de 500ms complete
          const firstMessage = state.chatHistory[0];
          if (state.currentStepId === 1 && firstMessage && firstMessage.role === 'bot' && firstMessage.stepId === 1) {
            // El mensaje de bienvenida está mostrado pero el paso no avanzó, avanzar ahora
            this._currentStepId.next(2);
            this.updateCurrentStep();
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
    this.updateCurrentStep();
    this._chatHistory.next([]);
    this._isCompleted.next(false);
    this._responses.next(new Map());
    this._isProcessing.next(false);
    this._isBotTyping.next(false);
    this._isDrawerOpen.next(false);
    this.clearStorage();
  }
}
