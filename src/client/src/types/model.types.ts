export interface Account {
  id: string;
  name: string;
  accountType: AccountTypeInfo;
  balance: number;
  currency: Currency;
  /** Multiplier into the preferred currency; only the account list sends it. */
  rateToPreferred?: number | null;
  /** What the signed-in user may do; absent from older APIs, which only returned own accounts. */
  role?: 'Owner' | 'Editor' | 'Viewer' | null;
  isShared?: boolean;
  /** Set only on accounts owned by somebody else. */
  ownerName?: string | null;
  createdAt: string;
}

export enum AccountType {
  Cash = 'Cash',
  BankAccount = 'BankAccount',
  CreditCard = 'CreditCard',
  Savings = 'Savings',
}

export interface AccountTypeInfo {
  id: string;
  name: string;
}


export interface TransactionType {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  type: TransactionType;
  createdAt: string;
}

export interface Transaction {
  id?: string;
  canModify?: boolean;
  createdByName?: string | null;
  amount: number;
  title?: string;
  description?: string;
  category?: Category;
  accountId?: string;
  account?: Account;
  transactionType?: TransactionType;
  date?: string;
}


export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  type: TransactionType;
  createdAt: string;
}

export interface Currency {
  id: string;
  iso4217Code: string;
  code?: string;
  name?: string;
  symbol?: string;
}

export interface Country {
  id: string;
  name: string;
}


export interface CategoryExpense {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
}

export interface TransactionDashboard {
  income: number;
  expense: number;
  quantity: number;
  goalQuantity: number;
  currentTotalBalance: number;
  preferredCurrency: string;
  categoryExpenses: CategoryExpense[];
}

export interface MonthlyReport {
  month: number;
  income: number;
  expense: number;
  transactionQuantity: number;
  categoryExpenses: CategoryExpense[];
}

export interface AnnualReport {
  year: number;
  preferredCurrency: string;
  months: MonthlyReport[];
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  target: number;
  currentAmount: number;
  targetPercent: number;
  creationTime: string;
  currency: Currency;
}

export type RecurrenceFrequency = 'Weekly' | 'BiWeekly' | 'Monthly' | 'Quarterly' | 'SemiAnnually' | 'Annually';

export interface RecurringTransaction {
  id?: string;
  canModify?: boolean;
  title: string;
  description?: string;
  amount: number;
  frequency: RecurrenceFrequency;
  category?: Category;
  account?: Account;
  transactionType?: TransactionType;
  startDate: string;
  endDate?: string;
  nextOccurrence?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateRecurringTransactionRequest {
  title: string;
  description?: string;
  amount: number;
  accountId: string;
  categoryId: string;
  transactionTypeId: string;
  frequency: RecurrenceFrequency;
  startDate: string;
  endDate?: string | null;
}

export interface UpdateRecurringTransactionRequest {
  title: string;
  description?: string;
  amount: number;
  categoryId: string;
  transactionTypeId: string;
  frequency: RecurrenceFrequency;
  startDate: string;
  endDate?: string | null;
  isActive: boolean;
}

export interface AIPreferences {
  enabled: boolean;
  [key: string]: any;
}

