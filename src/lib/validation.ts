// Validation constants and utilities for form inputs

// Maximum values based on PostgreSQL numeric limits and practical use
export const VALIDATION_LIMITS = {
  MAX_AMOUNT: 99999999.99,        // ~100 million (practical max for expenses)
  MIN_AMOUNT: 0.01,                // Minimum 1 paisa
  MAX_BALANCE: 999999999.99,      // ~1 billion for bank balances
  MIN_BALANCE: -999999999.99,     // Negative for credit accounts
  MAX_BUDGET: 99999999.99,        // Same as amount
  MAX_DESCRIPTION_LENGTH: 500,    // Text field limit
  MAX_NAME_LENGTH: 100,           // Name fields
};

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates an amount (for expenses, budgets, etc.)
 */
export const validateAmount = (amount: number | string): ValidationResult => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) {
    return { valid: false, error: 'Please enter a valid number' };
  }
  
  if (numAmount < VALIDATION_LIMITS.MIN_AMOUNT) {
    return { valid: false, error: `Amount must be at least ₹${VALIDATION_LIMITS.MIN_AMOUNT}` };
  }
  
  if (numAmount > VALIDATION_LIMITS.MAX_AMOUNT) {
    return { 
      valid: false, 
      error: `Amount cannot exceed ₹${VALIDATION_LIMITS.MAX_AMOUNT.toLocaleString('en-IN')}` 
    };
  }
  
  return { valid: true };
};

/**
 * Validates a balance (for bank accounts)
 */
export const validateBalance = (balance: number | string): ValidationResult => {
  const numBalance = typeof balance === 'string' ? parseFloat(balance) : balance;
  
  if (isNaN(numBalance)) {
    return { valid: false, error: 'Please enter a valid number' };
  }
  
  if (numBalance < VALIDATION_LIMITS.MIN_BALANCE || numBalance > VALIDATION_LIMITS.MAX_BALANCE) {
    return { 
      valid: false, 
      error: `Balance must be between ₹${VALIDATION_LIMITS.MIN_BALANCE.toLocaleString('en-IN')} and ₹${VALIDATION_LIMITS.MAX_BALANCE.toLocaleString('en-IN')}` 
    };
  }
  
  return { valid: true };
};

/**
 * Validates a budget limit
 */
export const validateBudget = (budget: number | string): ValidationResult => {
  const numBudget = typeof budget === 'string' ? parseFloat(budget) : budget;
  
  if (isNaN(numBudget)) {
    return { valid: false, error: 'Please enter a valid number' };
  }
  
  if (numBudget < VALIDATION_LIMITS.MIN_AMOUNT) {
    return { valid: false, error: `Budget must be at least ₹${VALIDATION_LIMITS.MIN_AMOUNT}` };
  }
  
  if (numBudget > VALIDATION_LIMITS.MAX_BUDGET) {
    return { 
      valid: false, 
      error: `Budget cannot exceed ₹${VALIDATION_LIMITS.MAX_BUDGET.toLocaleString('en-IN')}` 
    };
  }
  
  return { valid: true };
};

/**
 * Handler for paste events on number inputs to prevent invalid values
 */
export const handleNumberPaste = (
  e: React.ClipboardEvent<HTMLInputElement>,
  maxValue: number = VALIDATION_LIMITS.MAX_AMOUNT,
  onError?: (message: string) => void
): void => {
  const pastedText = e.clipboardData.getData('text');
  const num = parseFloat(pastedText);
  
  if (isNaN(num) || num > maxValue || num < 0) {
    e.preventDefault();
    if (onError) {
      onError('Pasted value is too large or invalid');
    }
  }
};

/**
 * Formats input value to prevent invalid number formats
 */
export const formatNumberInput = (value: string): string => {
  // Remove leading zeros except before decimal point
  let formatted = value.replace(/^0+(?=\d)/, '');
  
  // Ensure only valid number characters
  formatted = formatted.replace(/[^0-9.]/g, '');
  
  // Ensure only one decimal point
  const parts = formatted.split('.');
  if (parts.length > 2) {
    formatted = parts[0] + '.' + parts.slice(1).join('');
  }
  
  // Limit to 2 decimal places
  if (parts.length === 2 && parts[1].length > 2) {
    formatted = parts[0] + '.' + parts[1].substring(0, 2);
  }
  
  return formatted;
};

/**
 * Validates text length
 */
export const validateTextLength = (
  text: string,
  maxLength: number = VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH,
  fieldName: string = 'Text'
): ValidationResult => {
  if (text.length > maxLength) {
    return {
      valid: false,
      error: `${fieldName} cannot exceed ${maxLength} characters`
    };
  }
  return { valid: true };
};
