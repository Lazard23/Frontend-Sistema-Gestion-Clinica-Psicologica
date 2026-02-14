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
    message: '¡Hola! Reciba una cordial bienvenida al servicio de atención psicológica universitario. "Qué bueno que se haya animado a escribir".',
    nextStep: 2
  },
  {
    id: 2,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 3
  },
  {
    id: 3,
    type: 'bot-message',
    message: 'Gracias por compartir eso conmigo. Cuéntame, ¿qué ha estado pasando por tu mente o por tu corazón últimamente que te hizo sentir que hoy era un buen día para buscar apoyo?',
    nextStep: 4
  },
  {
    id: 4,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 5
  },
  {
    id: 5,
    type: 'bot-message',
    message: 'Entiendo. ¿Qué es lo que más te ha estado pesando hoy?',
    nextStep: 6
  },
  {
    id: 6,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 7
  },
  {
    id: 7,
    type: 'bot-message',
    message: 'Gracias por confiar en mí. ¿Sientes que hoy necesitas que te escuche un ratito más o te gustaría que buscáramos juntos algo que te dé un poquito de paz en este momento?',
    nextStep: 8
  },
  {
    id: 8,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 9
  },
  {
    id: 9,
    type: 'bot-message',
    message: 'Me alegra que estés aquí. ¿Estás en un lugar donde te sientas a gusto, con una mantita, o algo que te haga sentir protegido/a ahora mismo?',
    nextStep: 10
  },
  {
    id: 10,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 11
  },
  {
    id: 11,
    type: 'bot-message',
    message: 'A veces ponerle nombre a lo que sentimos ayuda un poco. Si tu estado de ánimo fuera el clima hoy, ¿cómo sería?',
    nextStep: 12
  },
  {
    id: 12,
    type: 'user-input',
    inputType: 'text-long',
    nextStep: 13
  },
  {
    id: 13,
    type: 'bot-message',
    message: 'Todo lo que usted comparta en este espacio es estrictamente confidencial, protegido por el secreto profesional.',
    nextStep: 14
  },
  {
    id: 14,
    type: 'bot-message',
    message: 'Mucho gusto que se haya acercado a nosotros, ¡Nos veremos pronto! Si necesita re agendar su cita, tiene la opción de hacerlo por este medio.',
    nextStep: 15
  },
  {
    id: 15,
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
