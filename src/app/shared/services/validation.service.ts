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
}
