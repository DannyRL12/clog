/**
 * Gestion des catégories de tâches
 *
 * Ce module permet de :
 * - Gérer les catégories de tâches avec couleurs et descriptions
 * - Associer des catégories aux tâches Jira et aux sessions de travail
 * - Filtrer et analyser le temps par catégorie
 * - Personnaliser l'organisation du travail
 */

import { TaskCategory } from "@/types";

/**
 * Catégories de tâches par défaut
 * Ces catégories couvrent les types de travail les plus courants
 */
export const defaultCategories: TaskCategory[] = [
  {
    id: "dev",
    name: "Développement",
    color: "#2563eb", // Bleu primary
    description:
      "Développement de fonctionnalités, correction de bugs, code review",
    isDefault: true,
  },
  {
    id: "meeting",
    name: "Réunions",
    color: "#7c3aed", // Violet
    description: "Réunions d'équipe, stand-ups, planification, revues",
    isDefault: true,
  },
  {
    id: "testing",
    name: "Tests",
    color: "#059669", // Vert success
    description: "Tests manuels, automatisés, QA, validation",
    isDefault: true,
  },
  {
    id: "documentation",
    name: "Documentation",
    color: "#d97706", // Orange warning
    description: "Rédaction, mise à jour de docs, spécifications",
    isDefault: true,
  },
  {
    id: "support",
    name: "Support",
    color: "#dc2626", // Rouge danger
    description: "Support client, debugging, incidents production",
    isDefault: true,
  },
  {
    id: "research",
    name: "Recherche",
    color: "#db2777", // Rose
    description: "Veille technologique, POC, exploration de solutions",
    isDefault: true,
  },
  {
    id: "maintenance",
    name: "Maintenance",
    color: "#6b7280", // Gris
    description: "Refactoring, optimisations, mise à jour dépendances",
    isDefault: true,
  },
  {
    id: "formation",
    name: "Formation",
    color: "#10b981", // Emerald
    description: "Apprentissage, formation, montée en compétences",
    isDefault: true,
  },
];

/**
 * Classe pour gérer les catégories de tâches
 */
export class TaskCategoryManager {
  private categories: TaskCategory[] = [];

  constructor() {
    this.loadCategories();
  }

  /**
   * Charger les catégories depuis le localStorage ou utiliser les valeurs par défaut
   */
  private loadCategories(): void {
    try {
      const stored = localStorage.getItem("chronolog-categories");
      if (stored) {
        this.categories = JSON.parse(stored);
        // Ajouter les catégories par défaut manquantes
        const existingIds = new Set(this.categories.map((c) => c.id));
        const missingDefaults = defaultCategories.filter(
          (c) => !existingIds.has(c.id),
        );
        if (missingDefaults.length > 0) {
          this.categories = [...this.categories, ...missingDefaults];
          this.saveCategories();
        }
      } else {
        this.categories = [...defaultCategories];
        this.saveCategories();
      }
    } catch (error) {
      console.error("Erreur lors du chargement des catégories:", error);
      this.categories = [...defaultCategories];
    }
  }

  /**
   * Sauvegarder les catégories dans le localStorage
   */
  private saveCategories(): void {
    try {
      localStorage.setItem(
        "chronolog-categories",
        JSON.stringify(this.categories),
      );
    } catch (error) {
      console.error("Erreur lors de la sauvegarde des catégories:", error);
    }
  }

  /**
   * Obtenir toutes les catégories
   */
  getCategories(): TaskCategory[] {
    return [...this.categories];
  }

  /**
   * Obtenir une catégorie par son ID
   */
  getCategoryById(id: string): TaskCategory | undefined {
    return this.categories.find((c) => c.id === id);
  }

  /**
   * Ajouter une nouvelle catégorie
   */
  addCategory(category: Omit<TaskCategory, "id">): TaskCategory {
    const newCategory: TaskCategory = {
      ...category,
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      isDefault: false,
    };

    this.categories.push(newCategory);
    this.saveCategories();
    return newCategory;
  }

  /**
   * Mettre à jour une catégorie existante
   */
  updateCategory(
    id: string,
    updates: Partial<Omit<TaskCategory, "id">>,
  ): boolean {
    const index = this.categories.findIndex((c) => c.id === id);
    if (index === -1) return false;

    this.categories[index] = { ...this.categories[index], ...updates };
    this.saveCategories();
    return true;
  }

  /**
   * Supprimer une catégorie (sauf les catégories par défaut)
   */
  deleteCategory(id: string): boolean {
    const category = this.getCategoryById(id);
    if (!category || category.isDefault) return false;

    this.categories = this.categories.filter((c) => c.id !== id);
    this.saveCategories();
    return true;
  }

  /**
   * Réinitialiser aux catégories par défaut
   */
  resetToDefaults(): void {
    this.categories = [...defaultCategories];
    this.saveCategories();
  }

  /**
   * Obtenir les catégories par couleur (pour les graphiques)
   */
  getCategoriesWithColors(): Array<{
    id: string;
    name: string;
    color: string;
  }> {
    return this.categories.map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
    }));
  }

  /**
   * Obtenir la couleur d'une catégorie
   */
  getCategoryColor(id: string): string {
    const category = this.getCategoryById(id);
    return category?.color || "#6b7280"; // Couleur par défaut (gris)
  }

  /**
   * Valider une nouvelle catégorie
   */
  validateCategory(category: Partial<TaskCategory>): string[] {
    const errors: string[] = [];

    if (!category.name || category.name.trim().length === 0) {
      errors.push("Le nom de la catégorie est requis");
    }

    if (category.name && category.name.trim().length > 50) {
      errors.push("Le nom de la catégorie ne peut pas dépasser 50 caractères");
    }

    if (!category.color || !/^#[0-9A-F]{6}$/i.test(category.color)) {
      errors.push(
        "Une couleur valide est requise (format hexadécimal #RRGGBB)",
      );
    }

    if (category.description && category.description.length > 200) {
      errors.push("La description ne peut pas dépasser 200 caractères");
    }

    // Vérifier l'unicité du nom
    const existingCategory = this.categories.find(
      (c) =>
        c.name.toLowerCase() === category.name?.toLowerCase().trim() &&
        c.id !== category.id,
    );
    if (existingCategory) {
      errors.push("Une catégorie avec ce nom existe déjà");
    }

    return errors;
  }
}

// Instance globale du gestionnaire de catégories
export const taskCategoryManager = new TaskCategoryManager();

/**
 * Hook pour obtenir les catégories et les fonctions de gestion
 */
export const useTaskCategories = () => {
  const getCategories = () => taskCategoryManager.getCategories();
  const getCategoryById = (id: string) =>
    taskCategoryManager.getCategoryById(id);
  const addCategory = (category: Omit<TaskCategory, "id">) =>
    taskCategoryManager.addCategory(category);
  const updateCategory = (
    id: string,
    updates: Partial<Omit<TaskCategory, "id">>,
  ) => taskCategoryManager.updateCategory(id, updates);
  const deleteCategory = (id: string) => taskCategoryManager.deleteCategory(id);
  const getCategoryColor = (id: string) =>
    taskCategoryManager.getCategoryColor(id);
  const validateCategory = (category: Partial<TaskCategory>) =>
    taskCategoryManager.validateCategory(category);

  return {
    getCategories,
    getCategoryById,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryColor,
    validateCategory,
  };
};

/**
 * Couleurs predéfinies pour les nouvelles catégories
 */
export const predefinedColors = [
  "#2563eb", // Bleu
  "#059669", // Vert
  "#d97706", // Orange
  "#dc2626", // Rouge
  "#7c3aed", // Violet
  "#db2777", // Rose
  "#10b981", // Emerald
  "#6b7280", // Gris
  "#4f46e5", // Indigo
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#8b5cf6", // Purple
];
