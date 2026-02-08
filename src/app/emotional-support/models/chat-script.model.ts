export interface ChatStep {
  id: number;
  type: 'bot-message' | 'user-input' | 'user-select' | 'completed';
  message?: string;
  inputType?: 'text-long' | 'text-short';
  options?: { label: string; value: any }[];
  nextStep: number;
}

export const CHAT_SCRIPT: ChatStep[] = [
  {
    id: 1,
    type: 'bot-message',
    message: '¡Hola! Reciba una cordial bienvenida al servicio de atención psicológica universitario. Qué bueno que se haya animado a escribir.',
    nextStep: 2
  },
  {
    id: 2,
    type: 'bot-message',
    message: 'Cuéntame un poco sobre ti. Tómese su tiempo para responder.',
    nextStep: 3
  },
  {
    id: 3,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 4
  },
  {
    id: 4,
    type: 'bot-message',
    message: 'Gracias por compartirlo. ¿Cuál es su carrera y qué semestre cursa?',
    nextStep: 5
  },
  {
    id: 5,
    type: 'user-input',
    inputType: 'text-short',
    nextStep: 6
  },
  {
    id: 6,
    type: 'bot-message',
    message: 'En una frase, ¿cuál es el tema principal que quiere tratar?',
    nextStep: 7
  },
  {
    id: 7,
    type: 'user-input',
    inputType: 'text-short',
    nextStep: 8
  },
  {
    id: 8,
    type: 'bot-message',
    message: '¿Ha estado en terapia antes?',
    nextStep: 9
  },
  {
    id: 9,
    type: 'user-select',
    options: [
      { label: 'SÍ', value: true },
      { label: 'NO', value: false }
    ],
    nextStep: 10
  },
  {
    id: 10,
    type: 'bot-message',
    message: 'Todo lo que usted comparta en este espacio es estrictamente confidencial, protegido por el secreto profesional.',
    nextStep: 11
  },
  {
    id: 11,
    type: 'bot-message',
    message: 'Mucho gusto que se haya acercado a nosotros. ¡Nos veremos pronto!',
    nextStep: 12
  },
  {
    id: 12,
    type: 'completed',
    nextStep: -1
  }
];

export interface ChatState {
  currentStepId: number;
  chatHistory: { stepId: number; role: 'bot' | 'user'; message: string; timestamp: string }[];
  responses: Map<number, any>;
  isCompleted: boolean;
  isDrawerOpen: boolean;
}
