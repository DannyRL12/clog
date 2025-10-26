import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { ExpenseProvider, useExpenses } from "@/contexts/ExpenseContext";
import { AddExpenseForm } from "@/components/expenses/AddExpenseForm";
import { ExpenseChart } from "@/components/expenses/ExpenseChart";
import { ExpenseViewer } from "@/components/expenses/ExpenseViewer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  Search,
  MoreHorizontal,
  Eye,
  Edit3,
  Trash2,
  MapPin,
  CreditCard,
  Camera,
} from "lucide-react";
import { Expense } from "@/types/expenses";
import { cn } from "@/lib/utils";

const ExpenseCard: React.FC<{
  expense: Expense;
  onView: (expense: Expense) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  formatCurrency: (amount: number) => string;
}> = ({ expense, onView, onEdit, onDelete, formatCurrency }) => {
  const { categories } = useExpenses();
  const category = categories.find((c) => c.id === expense.categoryId);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  const getPaymentMethodIcon = () => {
    switch (expense.paymentMethod) {
      case "card":
        return <CreditCard className="w-4 h-4" />;
      case "cash":
        return "💵";
      case "transfer":
        return "📱";
      default:
        return "💳";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {expense.receiptPhoto && (
              <div className="relative">
                <Camera className="w-4 h-4 text-blue-600" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3
                className="font-semibold text-lg truncate"
                title={expense.title}
              >
                {expense.title}
              </h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>{formatDate(expense.date)}</span>
                {expense.location && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span
                        className="truncate max-w-[100px]"
                        title={expense.location}
                      >
                        {expense.location}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(expense)}>
                <Eye className="w-4 h-4 mr-2" />
                Voir les détails
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(expense)}>
                <Edit3 className="w-4 h-4 mr-2" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(expense.id)}
                className="text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {category && (
              <Badge
                variant="secondary"
                className="gap-1"
                style={{
                  backgroundColor: `${category.color}20`,
                  color: category.color,
                }}
              >
                <span>{category.icon}</span>
                {category.name}
              </Badge>
            )}
            <div className="flex items-center gap-1 text-sm text-gray-500">
              {getPaymentMethodIcon()}
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(expense.amount)}
            </div>
          </div>
        </div>

        {expense.tags && expense.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {expense.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {expense.description && (
          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
            {expense.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

const AchatsContent: React.FC = () => {
  const { expenses, stats, categories, deleteExpense } = useExpenses();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>("current");
  const [viewingExpense, setViewingExpense] = useState<Expense | null>(null);

  // Filter expenses
  const filteredExpenses = useMemo(() => {
    let filtered = [...expenses];

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (expense) =>
          expense.title.toLowerCase().includes(search) ||
          expense.description?.toLowerCase().includes(search) ||
          expense.location?.toLowerCase().includes(search) ||
          expense.tags?.some((tag) => tag.includes(search)),
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (expense) => expense.categoryId === selectedCategory,
      );
    }

    // Month filter
    if (selectedMonth === "current") {
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      filtered = filtered.filter(
        (expense) =>
          expense.date.getMonth() === currentMonth &&
          expense.date.getFullYear() === currentYear,
      );
    }

    return filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [expenses, searchTerm, selectedCategory, selectedMonth]);

  const handleView = (expense: Expense) => {
    setViewingExpense(expense);
  };

  const handleEdit = (expense: Expense) => {
    setViewingExpense(expense);
  };

  const handleDelete = (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette dépense ?")) {
      deleteExpense(id);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-CA", {
      style: "currency",
      currency: "CAD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Achats & Dépenses
          </h1>
          <p className="text-gray-600 mt-1">
            Gérez vos dépenses et suivez votre budget
          </p>
        </div>
        <AddExpenseForm />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ce mois-ci</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(stats.monthlyTotal)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              {stats.monthlyComparison >= 0 ? (
                <TrendingUp className="w-4 h-4 text-red-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-green-500" />
              )}
              <span
                className={cn(
                  "text-sm font-medium",
                  stats.monthlyComparison >= 0
                    ? "text-red-500"
                    : "text-green-500",
                )}
              >
                {Math.abs(stats.monthlyComparison).toFixed(1)}%
              </span>
              <span className="text-sm text-gray-500">vs mois dernier</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Cette semaine
                </p>
                <p className="text-2xl font-bold">
                  {formatCurrency(stats.weeklyTotal)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Moyenne/jour
                </p>
                <p className="text-2xl font-bold">
                  {formatCurrency(stats.dailyAverage)}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Nb. dépenses
                </p>
                <p className="text-2xl font-bold">{filteredExpenses.length}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">📊</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart and Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseChart />

        <Card>
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Recherche
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Catégorie
              </label>
              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <span>{category.icon}</span>
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Période</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">Ce mois-ci</SelectItem>
                  <SelectItem value="all">Toutes les périodes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button variant="outline" className="w-full gap-2">
              <Filter className="w-4 h-4" />
              Réinitialiser les filtres
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Expenses List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Dépenses récentes
            <Badge variant="outline">
              {filteredExpenses.length} dépense(s)
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucune dépense trouvée
              </h3>
              <p className="text-gray-500 mb-4">
                Commencez par ajouter votre première dépense
              </p>
              <AddExpenseForm
                trigger={
                  <Button className="gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    Ajouter une dépense
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  onView={handleView}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  formatCurrency={formatCurrency}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense Viewer Modal */}
      {viewingExpense && (
        <ExpenseViewer
          expense={viewingExpense}
          isOpen={!!viewingExpense}
          onClose={() => setViewingExpense(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default function Achats() {
  return (
    <Layout>
      <ExpenseProvider>
        <AchatsContent />
      </ExpenseProvider>
    </Layout>
  );
}
