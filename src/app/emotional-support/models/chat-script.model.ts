export interface ChatStep {
  id: number;
  type: 'bot-message' | 'user-input' | 'user-select' | 'completed';
  message?: string;
  inputType?: 'text-long' | 'text-short' | 'select-dropdown';
  options?: { label: string; value: any }[];
  nextStep: number;
}

export const getChatScript = (majors: any[] = []): ChatStep[] => {
  const majorOptions = majors.map(m => ({ label: m.name, value: m.name }));
  const semesterOptions = Array.from({ length: 10 }, (_, i) => ({ label: `${i + 1}° Semestre`, value: `${i + 1}` }));

  return [
    {
      id: 1,
      type: 'bot-message',
      message: 'Hola 💛\nGracias por escribir al Servicio de Atención Psicológica Universitaria.\nQué bueno que te animaste a hacerlo.',
      nextStep: 100
    },
    {
      id: 100,
      type: 'bot-message',
      message: 'Este es un espacio confidencial y seguro.\nTodo lo que compartas está protegido por el secreto profesional.',
      nextStep: 101
    },
    {
      id: 101,
      type: 'bot-message',
      message: 'Voy a hacerte algunas preguntas para entender mejor cómo ayudarte.\nTómate tu tiempo para responder.',
      nextStep: 102
    },
    {
      id: 102,
      type: 'bot-message',
      message: '🧾 Información académica',
      nextStep: 2
    },
    // 1️⃣ ¿Cuál es tu carrera?
    {
      id: 2,
      type: 'bot-message',
      message: '1️⃣ ¿Cuál es tu carrera?',
      nextStep: 3
    },
    {
      id: 3,
      type: 'user-input',
      inputType: 'select-dropdown',
      options: majorOptions,
      nextStep: 4
    },
    // 2️⃣ ¿Qué semestre estás cursando?
    {
      id: 4,
      type: 'bot-message',
      message: '2️⃣ ¿Qué semestre estás cursando?',
      nextStep: 5
    },
    {
      id: 5,
      type: 'user-input',
      inputType: 'select-dropdown',
      options: semesterOptions,
      nextStep: 6
    },
    // 3️⃣ En una frase, ¿cuál es el tema principal que te gustaría trabajar?
    {
      id: 6,
      type: 'bot-message',
      message: '3️⃣ En una frase, ¿cuál es el tema principal que te gustaría trabajar?',
      nextStep: 7
    },
    {
      id: 7,
      type: 'user-select',
      options: [
        { label: 'Dificultad para dormir', value: 'Dificultad para dormir' },
        { label: 'Cambios en el apetito', value: 'Cambios en el apetito' },
        { label: 'Cansancio constante', value: 'Cansancio constante' },
        { label: 'Ataques de ansiedad', value: 'Ataques de ansiedad' },
        { label: 'Llanto frecuente', value: 'Llanto frecuente' },
        { label: 'Ninguno', value: 'Ninguno' }
      ],
      nextStep: 8
    },
    // 4️⃣ ¿Has estado en terapia antes?
    {
      id: 8,
      type: 'bot-message',
      message: '4️⃣ ¿Has estado en terapia antes?',
      nextStep: 9
    },
    {
      id: 9,
      type: 'user-select',
      options: [
        { label: 'Sí', value: 'Sí' },
        { label: 'No', value: 'No' },
        { label: 'Actualmente estoy en proceso', value: 'Actualmente estoy en proceso' }
      ],
      nextStep: 10
    },
    // 5️⃣ ¿Qué te gustaría trabajar principalmente?
    {
      id: 10,
      type: 'bot-message',
      message: '5️⃣ ¿Qué te gustaría trabajar principalmente?',
      nextStep: 11
    },
    {
      id: 11,
      type: 'user-select',
      options: [
        { label: 'Estrés académico', value: 'Estrés académico' },
        { label: 'Ansiedad', value: 'Ansiedad' },
        { label: 'Tristeza persistente', value: 'Tristeza persistente' },
        { label: 'Problemas familiares', value: 'Problemas familiares' },
        { label: 'Problemas de pareja', value: 'Problemas de pareja' },
        { label: 'Dificultad para concentrarme', value: 'Dificultad para concentrarme' },
        { label: 'No estoy seguro/a, solo no me siento bien', value: 'No estoy seguro/a, solo no me siento bien' }
      ],
      nextStep: 12
    },
    // 6️⃣ ¿Desde hace cuánto te sientes así?
    {
      id: 12,
      type: 'bot-message',
      message: '6️⃣ ¿Desde hace cuánto te sientes así?',
      nextStep: 13
    },
    {
      id: 13,
      type: 'user-select',
      options: [
        { label: 'Días', value: 'Días' },
        { label: '1–2 semanas', value: '1–2 semanas' },
        { label: 'Más de un mes', value: 'Más de un mes' },
        { label: 'Varios meses', value: 'Varios meses' },
        { label: 'No estoy seguro/a', value: 'No estoy seguro/a' }
      ],
      nextStep: 14
    },
    // 7️⃣ En este momento, ¿qué tan intenso es lo que sientes?
    {
      id: 14,
      type: 'bot-message',
      message: '7️⃣ En este momento, ¿qué tan intenso es lo que sientes? (Escala del 1 al 10)',
      nextStep: 15
    },
    {
      id: 15,
      type: 'user-select',
      options: Array.from({ length: 10 }, (_, i) => ({ label: `${i + 1}`, value: `${i + 1}` })),
      nextStep: 16
    },
    // 8️⃣ ¿Has tenido alguno de estos síntomas últimamente?
    {
      id: 16,
      type: 'bot-message',
      message: '8️⃣ ¿Has tenido alguno de estos síntomas últimamente?',
      nextStep: 17
    },
    {
      id: 17,
      type: 'user-select',
      options: [
        { label: 'Dificultad para dormir', value: 'Dificultad para dormir' },
        { label: 'Cambios en el apetito', value: 'Cambios en el apetito' },
        { label: 'Cansancio constante', value: 'Cansancio constante' },
        { label: 'Ataques de ansiedad', value: 'Ataques de ansiedad' },
        { label: 'Llanto frecuente', value: 'Llanto frecuente' },
        { label: 'Ninguno', value: 'Ninguno' }
      ],
      nextStep: 18
    },
    // Preguntas abiertas finales
    {
      id: 18,
      type: 'bot-message',
      message: '¿Hay algún detalle específico que consideres importante mencionar y que no haya aparecido en las preguntas anteriores?',
      nextStep: 19
    },
    {
      id: 19,
      type: 'user-input',
      inputType: 'text-long',
      nextStep: 20
    },
    {
      id: 20,
      type: 'bot-message',
      message: '¿Qué esperas que cambie o mejore después de iniciar este proceso?',
      nextStep: 21
    },
    {
      id: 21,
      type: 'user-input',
      inputType: 'text-long',
      nextStep: 22
    },
    // Cierre
    {
      id: 22,
      type: 'bot-message',
      message: 'Gracias por compartir esto 💛\nCon esta información podremos asignarte la cita más adecuada para ti.',
      nextStep: 23
    },
    {
      id: 23,
      type: 'bot-message',
      message: 'Si necesitas reagendar tu cita más adelante, podrás hacerlo en el espacio de agendar cita.\nNos veremos pronto.',
      nextStep: 24
    },
    {
      id: 24,
      type: 'completed',
      nextStep: -1
    }
  ];
};

export interface ChatState {
  currentStepId: number;
  chatHistory: { stepId: number; role: 'bot' | 'user'; message: string; timestamp: string }[];
  responses: Map<number, any>;
  isCompleted: boolean;
  isDrawerOpen: boolean;
}
