/**
 * FormatUtils — Clase de utilidad para formateo de datos (moneda, fechas, etc.)
 */
export class FormatUtils {
  /**
   * Formatea un número con separador de miles y decimales fijos.
   * Por defecto usa configuración US (1,250.00).
   */
  static formatMoney(val: number | string, decimals: number = 2): string {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    
    if (isNaN(num)) return '0.00';

    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(num);
  }

  /**
   * Formatea un número simple (cantidades) ocultando ceros a la derecha.
   */
  static formatSimple(val: number | string): string {
    const num = Number(val);
    if (isNaN(num)) return '0';
    
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 5
    }).format(num);
  }

  /**
   * Formatea una fecha YYYY-MM-DD a DD/MM/YYYY.
   */
  static formatDate(dateStr: string): string {
    if (!dateStr) return '';
    // Si ya viene de DB como Date o string con guiones
    const cleanDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const parts = cleanDate.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  /**
   * Acorta un texto largo añadiendo puntos suspensivos.
   */
  static truncate(text: string, length: number): string {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  }
}
