import React, { createContext, useContext, useState, useEffect } from "react";
import { Expense, ExpenseCategory, ExpenseStats } from "@/types/expenses";

interface ExpenseContextValue {
  expenses: Expense[];
  categories: ExpenseCategory[];
  stats: ExpenseStats;

  // Actions
  addExpense: (
    expense: Omit<Expense, "id" | "createdAt" | "updatedAt">,
  ) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  // Category management
  addCategory: (category: Omit<ExpenseCategory, "id">) => void;
  updateCategory: (id: string, updates: Partial<ExpenseCategory>) => void;
  deleteCategory: (id: string) => void;

  // Helpers
  getExpensesByCategory: (categoryId: string) => Expense[];
  getExpensesByDateRange: (startDate: Date, endDate: Date) => Expense[];
  getTotalByCategory: (categoryId: string, month?: string) => number;
  refreshStats: () => void;
}

const ExpenseContext = createContext<ExpenseContextValue | undefined>(
  undefined,
);

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
};

// Default categories
const defaultCategories: ExpenseCategory[] = [
  { id: "food", name: "Alimentation", color: "#f59e0b", icon: "🍽️" },
  { id: "transport", name: "Transport", color: "#3b82f6", icon: "🚗" },
  { id: "shopping", name: "Achats", color: "#8b5cf6", icon: "🛍️" },
  { id: "housing", name: "Logement", color: "#10b981", icon: "🏠" },
  { id: "entertainment", name: "Loisirs", color: "#ef4444", icon: "🎬" },
  { id: "health", name: "Santé", color: "#06b6d4", icon: "🏥" },
  { id: "education", name: "Éducation", color: "#84cc16", icon: "📚" },
  { id: "other", name: "Autres", color: "#6b7280", icon: "📦" },
];

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] =
    useState<ExpenseCategory[]>(defaultCategories);
  const [stats, setStats] = useState<ExpenseStats>({
    totalExpenses: 0,
    monthlyTotal: 0,
    weeklyTotal: 0,
    dailyAverage: 0,
    categoryBreakdown: {},
    monthlyComparison: 0,
  });

  // Load data from localStorage
  useEffect(() => {
    const storedExpenses = localStorage.getItem("chronolog-expenses");
    const storedCategories = localStorage.getItem(
      "chronolog-expense-categories",
    );

    if (storedExpenses) {
      try {
        const parsed = JSON.parse(storedExpenses);
        const expensesWithDates = parsed.map((expense: any) => ({
          ...expense,
          date: new Date(expense.date),
          createdAt: new Date(expense.createdAt),
          updatedAt: new Date(expense.updatedAt),
        }));
        setExpenses(expensesWithDates);
      } catch (error) {
        console.error("Error loading expenses:", error);
      }
    }

    if (storedCategories) {
      try {
        const parsed = JSON.parse(storedCategories);
        setCategories([...defaultCategories, ...parsed]);
      } catch (error) {
        console.error("Error loading categories:", error);
        setCategories(defaultCategories);
      }
    }

    // Add some demo data
    if (!storedExpenses) {
      const demoExpenses: Expense[] = [
        {
          id: "demo-1",
          title: "Courses Carrefour",
          amount: 45.3,
          categoryId: "food",
          date: new Date(),
          description: "Courses hebdomadaires",
          paymentMethod: "card",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "demo-2",
          title: "Essence",
          amount: 65.0,
          categoryId: "transport",
          date: new Date(Date.now() - 24 * 60 * 60 * 1000),
          paymentMethod: "card",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      setExpenses(demoExpenses);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("chronolog-expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    const customCategories = categories.filter(
      (cat) => !defaultCategories.some((def) => def.id === cat.id),
    );
    localStorage.setItem(
      "chronolog-expense-categories",
      JSON.stringify(customCategories),
    );
  }, [categories]);

  // Calculate stats
  const calculateStats = () => {
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    const monthlyExpenses = expenses.filter((e) => e.date >= thisMonth);
    const weeklyExpenses = expenses.filter((e) => e.date >= thisWeek);
    const lastMonthExpenses = expenses.filter(
      (e) => e.date >= lastMonth && e.date <= lastMonthEnd,
    );

    const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
    const weeklyTotal = weeklyExpenses.reduce((sum, e) => sum + e.amount, 0);
    const lastMonthTotal = lastMonthExpenses.reduce(
      (sum, e) => sum + e.amount,
      0,
    );

    const categoryBreakdown: { [key: string]: number } = {};
    monthlyExpenses.forEach((expense) => {
      categoryBreakdown[expense.categoryId] =
        (categoryBreakdown[expense.categoryId] || 0) + expense.amount;
    });

    const monthlyComparison =
      lastMonthTotal > 0
        ? ((monthlyTotal - lastMonthTotal) / lastMonthTotal) * 100
        : 0;

    const daysInMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();
    const dailyAverage = monthlyTotal / now.getDate();

    setStats({
      totalExpenses,
      monthlyTotal,
      weeklyTotal,
      dailyAverage,
      categoryBreakdown,
      monthlyComparison,
    });
  };

  useEffect(() => {
    calculateStats();
  }, [expenses]);

  const addExpense = (
    expenseData: Omit<Expense, "id" | "createdAt" | "updatedAt">,
  ) => {
    const newExpense: Expense = {
      ...expenseData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const updateExpense = (id: string, updates: Partial<Expense>) => {
    setExpenses((prev) =>
      prev.map((expense) =>
        expense.id === id
          ? { ...expense, ...updates, updatedAt: new Date() }
          : expense,
      ),
    );
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  };

  const addCategory = (categoryData: Omit<ExpenseCategory, "id">) => {
    const newCategory: ExpenseCategory = {
      ...categoryData,
      id: Date.now().toString(),
    };
    setCategories((prev) => [...prev, newCategory]);
  };

  const updateCategory = (id: string, updates: Partial<ExpenseCategory>) => {
    setCategories((prev) =>
      prev.map((category) =>
        category.id === id ? { ...category, ...updates } : category,
      ),
    );
  };

  const deleteCategory = (id: string) => {
    // Don't delete default categories
    if (defaultCategories.some((cat) => cat.id === id)) return;
    setCategories((prev) => prev.filter((category) => category.id !== id));
  };

  const getExpensesByCategory = (categoryId: string) => {
    return expenses.filter((expense) => expense.categoryId === categoryId);
  };

  const getExpensesByDateRange = (startDate: Date, endDate: Date) => {
    return expenses.filter(
      (expense) => expense.date >= startDate && expense.date <= endDate,
    );
  };

  const getTotalByCategory = (categoryId: string, month?: string) => {
    let filteredExpenses = expenses.filter((e) => e.categoryId === categoryId);

    if (month) {
      const [year, monthNum] = month.split("-").map(Number);
      filteredExpenses = filteredExpenses.filter(
        (e) =>
          e.date.getFullYear() === year && e.date.getMonth() === monthNum - 1,
      );
    }

    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  };

  const refreshStats = () => {
    calculateStats();
  };

  const value: ExpenseContextValue = {
    expenses,
    categories,
    stats,
    addExpense,
    updateExpense,
    deleteExpense,
    addCategory,
    updateCategory,
    deleteCategory,
    getExpensesByCategory,
    getExpensesByDateRange,
    getTotalByCategory,
    refreshStats,
  };

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
};
