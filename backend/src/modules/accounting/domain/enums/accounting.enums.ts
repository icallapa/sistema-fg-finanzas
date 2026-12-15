/**
 * Estructura oficial del Plan de Cuentas: 5 niveles con longitudes 1-1-1-2-2.
 * Longitudes acumuladas: Nivel 1 = 1, Nivel 2 = 2, Nivel 3 = 3, Nivel 4 = 5, Nivel 5 = 7.
 * Ejemplo: 1 -> 11 -> 111 -> 11101 -> 1110101 / 1110103
 */
export const ACCOUNT_LEVEL_LENGTHS = [1, 2, 3, 5, 7] as const;

export type AccountType = 'TITLE' | 'MOVEMENT';

export type AccountGroup =
  | 'ASSET'
  | 'LIABILITY'
  | 'EQUITY'
  | 'EXPENSE'
  | 'INCOME'
  | 'CONTINGENT_DEBIT'
  | 'CONTINGENT_CREDIT'
  | 'ORDER_DEBIT'
  | 'ORDER_CREDIT';

export type AccountNature = 'DEBIT' | 'CREDIT';

export type FiscalYearStatus = 'OPEN' | 'CLOSED';
export type PeriodStatus = 'OPEN' | 'CLOSED' | 'REOPENED';
export type NumberingMode = 'MONTHLY' | 'ANNUAL';

export function resolveAccountLevel(code: string): number | null {
  const idx = (ACCOUNT_LEVEL_LENGTHS as readonly number[]).indexOf(code.length);
  return idx === -1 ? null : idx + 1;
}

export function resolveParentCode(code: string): string | null {
  const level = resolveAccountLevel(code);
  if (!level || level === 1) return null;
  const parentLen = ACCOUNT_LEVEL_LENGTHS[level - 2];
  return code.slice(0, parentLen);
}

export function resolveGroupFromDigit(firstDigit: string): {
  group: AccountGroup;
  nature: AccountNature;
} {
  switch (firstDigit) {
    case '1':
      return { group: 'ASSET', nature: 'DEBIT' };
    case '2':
      return { group: 'LIABILITY', nature: 'CREDIT' };
    case '3':
      return { group: 'EQUITY', nature: 'CREDIT' };
    case '4':
      return { group: 'EXPENSE', nature: 'DEBIT' };
    case '5':
      return { group: 'INCOME', nature: 'CREDIT' };
    case '6':
      return { group: 'CONTINGENT_DEBIT', nature: 'DEBIT' };
    case '7':
      return { group: 'CONTINGENT_CREDIT', nature: 'CREDIT' };
    case '8':
      return { group: 'ORDER_DEBIT', nature: 'DEBIT' };
    case '9':
      return { group: 'ORDER_CREDIT', nature: 'CREDIT' };
    default:
      return { group: 'ASSET', nature: 'DEBIT' };
  }
}
