import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ValidationService {

  constructor() { }

  /**
   * Valida que una URL sea válida y tenga un formato correcto
   * No solo verifica que empiece con http/https, sino que tenga:
   * - Protocolo válido (http:// o https://)
   * - Dominio válido (con TLD válido como .com, .org, .edu, etc.)
   * - No acepta valores como "https://no-es-unvalorvalidoparaulr"
   */
  isValidUrl(url: string): boolean {
    if (!url || url.trim() === '') {
      return false;
    }

    try {
      // Primero verificar que tenga protocolo http o https
      if (!url.match(/^https?:\/\//i)) {
        return false;
      }

      // Intentar crear un objeto URL
      const urlObj = new URL(url);

      // Verificar que el protocolo sea http o https
      if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
        return false;
      }

      // Verificar que tenga un hostname válido
      // Debe tener al menos un punto (para separar dominio y TLD)
      // y no puede ser solo "localhost" sin dominio
      const hostname = urlObj.hostname;

      if (!hostname || hostname === '') {
        return false;
      }

      // Verificar que el hostname tenga un formato válido
      // Debe tener al menos un punto para dominios reales (ej: google.com)
      // o ser localhost para desarrollo
      if (hostname !== 'localhost' && !hostname.includes('.')) {
        return false;
      }

      // Verificar que el TLD sea válido (al menos 2 caracteres después del último punto)
      if (hostname !== 'localhost') {
        const parts = hostname.split('.');
        const tld = parts[parts.length - 1];
        if (tld.length < 2) {
          return false;
        }

        // Verificar que no contenga caracteres inválidos en el dominio
        const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]$/;
        for (let i = 0; i < parts.length; i++) {
          if (parts[i] !== '*' && !domainPattern.test(parts[i])) {
            return false;
          }
        }
      }

      // Verificar que no sea una URL con texto inválido después del dominio
      // como "https://no-es-unvalorvalidoparaulr"
      // Esto se detecta porque no hay estructura de dominio válida
      if (hostname.split('.').length < 2 && hostname !== 'localhost') {
        return false;
      }

      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Obtiene un mensaje de error específico para URLs inválidas
   */
  getUrlErrorMessage(url: string): string {
    if (!url || url.trim() === '') {
      return 'El campo de URL es requerido.';
    }

    if (!url.match(/^https?:\/\//i)) {
      return 'La URL debe comenzar con http:// o https://';
    }

    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;

      if (!hostname || hostname === '') {
        return 'La URL debe contener un dominio válido.';
      }

      if (!hostname.includes('.') && hostname !== 'localhost') {
        return 'El dominio debe tener un formato válido (ej: google.com, example.org).';
      }

      if (hostname.split('.').length < 2 && hostname !== 'localhost') {
        return 'La URL no tiene un dominio válido. Ejemplo válido: https://www.ejemplo.com';
      }
    } catch (e) {
      return 'El formato de la URL no es válido.';
    }

    return 'La URL ingresada no es válida.';
  }

  /**
   * Valida la longitud máxima de un campo de texto
   * @param value El valor a validar
   * @param maxLength La longitud máxima permitida
   * @returns true si cumple la longitud máxima o está vacío, false si excede
   */
  validateMaxLength(value: string | null | undefined, maxLength: number): boolean {
    if (!value || value.trim() === '') {
      return true;
    }
    return value.length <= maxLength;
  }

  /**
   * Obtiene un mensaje de error para campos que exceden la longitud máxima
   * @param fieldName Nombre del campo para mostrar en el mensaje
   * @param maxLength La longitud máxima permitida
   * @returns Mensaje de error formateado
   */
  getMaxLengthErrorMessage(fieldName: string, maxLength: number): string {
    return `El campo ${fieldName} no puede exceder los ${maxLength} caracteres.`;
  }

  /**
   * Valida campos de texto con múltiples restricciones (requerido, longitud máxima, patrón)
   * @param value El valor a validar
   * @param options Opciones de validación
   * @returns Objeto con isValid y mensaje de error
   */
  validateTextField(
    value: string | null | undefined,
    options: {
      fieldName: string;
      required?: boolean;
      maxLength?: number;
      minLength?: number;
      pattern?: RegExp;
      patternMessage?: string;
    }
  ): { isValid: boolean; errorMessage?: string } {
    const { fieldName, required, maxLength, minLength, pattern, patternMessage } = options;

    // Validar requerido
    if (required && (!value || value.trim() === '')) {
      return { isValid: false, errorMessage: `El campo ${fieldName} es obligatorio.` };
    }

    // Si no hay valor y no es requerido, es válido
    if (!value || value.trim() === '') {
      return { isValid: true };
    }

    // Validar longitud mínima
    if (minLength !== undefined && value.length < minLength) {
      return {
        isValid: false,
        errorMessage: `El campo ${fieldName} debe tener al menos ${minLength} caracteres.`
      };
    }

    // Validar longitud máxima
    if (maxLength !== undefined && value.length > maxLength) {
      return {
        isValid: false,
        errorMessage: this.getMaxLengthErrorMessage(fieldName, maxLength)
      };
    }

    // Validar patrón
    if (pattern && !pattern.test(value)) {
      return {
        isValid: false,
        errorMessage: patternMessage || `El formato del campo ${fieldName} no es válido.`
      };
    }

    return { isValid: true };
  }
}
