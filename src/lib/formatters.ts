/**
 * Utilitários para formatação e validação de campos de formulário
 */

// ========== FORMATAÇÃO DE CPF ==========
export const formatCPF = (value: string | undefined | null): string => {
  // Garantir que temos uma string para trabalhar
  if (!value) return '';
  
  // Converter para string se não for
  const stringValue = String(value);
  
  // Remove todos os caracteres não numéricos
  const numbers = stringValue.replace(/\D/g, '');
  
  // Limita a 11 dígitos
  const limitedNumbers = numbers.slice(0, 11);
  
  // Aplica a máscara de CPF (000.000.000-00)
  if (limitedNumbers.length <= 3) {
    return limitedNumbers;
  } else if (limitedNumbers.length <= 6) {
    return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3)}`;
  } else if (limitedNumbers.length <= 9) {
    return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3, 6)}.${limitedNumbers.slice(6)}`;
  } else {
    return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3, 6)}.${limitedNumbers.slice(6, 9)}-${limitedNumbers.slice(9)}`;
  }
};

export const unformatCPF = (value: string | undefined | null): string => {
  // Garantir que temos uma string para trabalhar
  if (!value) return '';
  
  // Converter para string se não for
  const stringValue = String(value);
  
  // Remove todos os caracteres não numéricos
  return stringValue.replace(/\D/g, '');
};

export const validateCPF = (cpf: string): boolean => {
  const numbers = unformatCPF(cpf);
  
  // Verifica se tem 11 dígitos
  if (numbers.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(numbers)) return false;
  
  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers.charAt(i)) * (10 - i);
  }
  let remainder = 11 - (sum % 11);
  const digit1 = remainder >= 10 ? 0 : remainder;
  
  if (digit1 !== parseInt(numbers.charAt(9))) return false;
  
  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers.charAt(i)) * (11 - i);
  }
  remainder = 11 - (sum % 11);
  const digit2 = remainder >= 10 ? 0 : remainder;
  
  return digit2 === parseInt(numbers.charAt(10));
};

// ========== FORMATAÇÃO DE TELEFONE ==========
export const formatPhone = (value: string | undefined | null): string => {
  // Garantir que temos uma string para trabalhar
  if (!value) return '';
  
  // Converter para string se não for
  const stringValue = String(value);
  
  // Remove todos os caracteres não numéricos
  const numbers = stringValue.replace(/\D/g, '');
  
  // Limita a 11 dígitos (celular com DDD)
  const limitedNumbers = numbers.slice(0, 11);
  
  // Se não há números, retorna vazio
  if (limitedNumbers.length === 0) return '';
  
  // Aplica a máscara de telefone brasileiro
  if (limitedNumbers.length <= 2) {
    return limitedNumbers;
  } else if (limitedNumbers.length <= 6) {
    return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2)}`;
  } else if (limitedNumbers.length === 7) {
    // Transição: (00) 0000-0
    return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 6)}-${limitedNumbers.slice(6)}`;
  } else if (limitedNumbers.length === 8) {
    // Transição: (00) 0000-00
    return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 6)}-${limitedNumbers.slice(6)}`;
  } else if (limitedNumbers.length === 9) {
    // Transição: (00) 0000-000 ou (00) 90000-0
    if (limitedNumbers.charAt(2) === '9') {
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 7)}-${limitedNumbers.slice(7)}`;
    } else {
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 6)}-${limitedNumbers.slice(6)}`;
    }
  } else if (limitedNumbers.length === 10) {
    // Telefone fixo completo: (00) 0000-0000
    return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 6)}-${limitedNumbers.slice(6)}`;
  } else if (limitedNumbers.length === 11) {
    // Celular completo: (00) 90000-0000
    if (limitedNumbers.charAt(2) === '9') {
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 7)}-${limitedNumbers.slice(7)}`;
    } else {
      // Número especial com 11 dígitos: (00) 0000-00000
      return `(${limitedNumbers.slice(0, 2)}) ${limitedNumbers.slice(2, 6)}-${limitedNumbers.slice(6)}`;
    }
  }
  
  return limitedNumbers;
};

export const unformatPhone = (value: string | undefined | null): string => {
  // Garantir que temos uma string para trabalhar
  if (!value) return '';
  
  // Converter para string se não for
  const stringValue = String(value);
  
  // Remove todos os caracteres não numéricos
  return stringValue.replace(/\D/g, '');
};

export const validatePhone = (phone: string): boolean => {
  const numbers = unformatPhone(phone);
  
  // Verifica se tem pelo menos 10 dígitos (telefone fixo) ou 11 dígitos (celular)
  if (numbers.length < 10 || numbers.length > 11) return false;
  
  // Verifica se começa com um DDD válido (11-99)
  const ddd = parseInt(numbers.slice(0, 2));
  if (ddd < 11 || ddd > 99) return false;
  
  // Para celular (11 dígitos), o terceiro dígito deve ser 9
  if (numbers.length === 11 && numbers.charAt(2) !== '9') {
    // Permite números antigos que ainda não foram migrados para o 9º dígito
    // ou considera como telefone fixo com DDD
    console.warn('⚠️ Telefone com 11 dígitos sem o 9º dígito. Pode ser um número antigo.');
  }
  
  return true;
};

// ========== FORMATAÇÃO DE VALORES MONETÁRIOS (comportamento POS) ==========
export const formatCurrencyInput = (value: string): string => {
  // Remove todos os caracteres não numéricos
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return '0,00';
  
  // Comportamento POS: cada dígito "empurra" os anteriores para a esquerda
  // Digite 2 -> 0,02; Digite 5 -> 0,25; Digite 0 -> 2,50
  const numberValue = parseInt(numbers);
  
  // Formata com separadores brasileiros (sempre divide por 100 para centavos)
  const formatted = (numberValue / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  return formatted;
};

export const formatCurrencyDisplay = (value: string): string => {
  // Remove todos os caracteres não numéricos
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return 'R$ 0,00';
  
  // Converte para número com centavos
  const numberValue = parseInt(numbers) / 100;
  
  // Formata como moeda brasileira
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(numberValue);
};

export const unformatCurrency = (value: string): string => {
  // Remove todos os caracteres não numéricos
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return '0';
  
  // Converte para número com centavos e retorna como string para cálculos
  const numberValue = parseInt(numbers) / 100;
  return numberValue.toString();
};

export const unformatCurrencyAsInteger = (value: string): string => {
  // Remove todos os caracteres não numéricos e retorna como centavos (inteiros) para manter comportamento POS
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return '0';
  
  // Remove zeros à esquerda e retorna os centavos como string
  return parseInt(numbers).toString();
};

export const formatCurrencyForStorage = (value: string): number => {
  // Remove todos os caracteres não numéricos
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return 0;
  
  // Converte para número com centavos
  return parseInt(numbers) / 100;
};

// ========== VALIDAÇÃO DE ENTRADA NUMÉRICA ==========
export const isNumericInput = (key: string): boolean => {
  // Permite números, backspace, delete, tab, escape, enter, home, end, setas
  const allowedKeys = [
    'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'Home', 'End',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'
  ];
  
  return !isNaN(Number(key)) || allowedKeys.includes(key);
};

export const preventNonNumericInput = (e: React.KeyboardEvent<HTMLInputElement>): void => {
  if (!isNumericInput(e.key)) {
    e.preventDefault();
  }
};

// ========== FORMATAÇÃO DE PERCENTUAL ==========
export const formatPercentageInput = (value: string): string => {
  // Remove tudo que não é número ou ponto/vírgula
  const cleaned = value.replace(/[^\d.,]/g, '');
  
  // Substitui todas as vírgulas por pontos para padronizar
  const normalized = cleaned.replace(/,/g, '.');
  
  // Remove pontos extras (mantém apenas o primeiro)
  const parts = normalized.split('.');
  if (parts.length > 2) {
    return parts[0] + '.' + parts.slice(1).join('');
  }
  
  return normalized;
};

export const validatePercentageInput = (e: React.KeyboardEvent<HTMLInputElement>): void => {
  const key = e.key;
  const value = e.currentTarget.value;
  
  // Permite teclas de controle
  const controlKeys = [
    'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'Home', 'End',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'
  ];
  
  if (controlKeys.includes(key)) {
    return;
  }
  
  // Permite números
  if (/^\d$/.test(key)) {
    return;
  }
  
  // Permite ponto ou vírgula (mas apenas um)
  if ((key === '.' || key === ',') && !value.includes('.') && !value.includes(',')) {
    return;
  }
  
  // Bloqueia qualquer outra tecla
  e.preventDefault();
};

// ========== FORMATAÇÃO AUTOMÁTICA DE PERCENTUAL (comportamento POS) ==========
export const formatPercentageAutoInput = (value: string): string => {
  // Remove todos os caracteres não numéricos
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return '0,00';
  
  // Comportamento POS para percentuais: igual aos campos monetários
  // Digite 1 -> 0,01%; Digite 0 -> 0,10%; Digite 5 -> 1,05%
  const numberValue = parseInt(numbers);
  
  // Formata com separadores brasileiros (divide por 100 para comportamento POS)
  const formatted = (numberValue / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  return formatted;
};

export const unformatPercentage = (value: string): string => {
  // Remove formatação e retorna como centavos percentuais (comportamento POS)
  const numbers = value.replace(/\D/g, '');
  
  if (!numbers) return '0';
  
  // Para percentual POS: retorna centavos (105 para 1,05%)
  const numberValue = parseInt(numbers);
  
  return numberValue.toString();
};

export const validatePercentageAutoInput = (e: React.KeyboardEvent<HTMLInputElement>): void => {
  const key = e.key;
  
  // Permite teclas de controle
  const controlKeys = [
    'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'Home', 'End',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'
  ];
  
  if (controlKeys.includes(key)) {
    return;
  }
  
  // Permite apenas números
  if (/^\d$/.test(key)) {
    return;
  }
  
  // Bloqueia qualquer outra tecla
  e.preventDefault();
};
