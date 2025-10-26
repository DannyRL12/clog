export interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
  budget?: number; // Budget mensuel optionnel
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  date: Date;
  description?: string;
  receiptPhoto?: string; // URL de la photo de facture
  location?: string;
  paymentMethod: "cash" | "card" | "transfer" | "other";
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MonthlyBudget {
  month: string; // "2024-01" format
  totalBudget: number;
  categoryBudgets: { [categoryId: string]: number };
}

export interface ExpenseStats {
  totalExpenses: number;
  monthlyTotal: number;
  weeklyTotal: number;
  dailyAverage: number;
  categoryBreakdown: { [categoryId: string]: number };
  monthlyComparison: number; // % par rapport au mois précédent
}
