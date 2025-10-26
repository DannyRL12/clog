import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Camera,
  Upload,
  X,
  MapPin,
  CreditCard,
  Banknote,
  Smartphone,
  MoreHorizontal,
  ArrowLeft,
  Edit3,
  Save,
  Trash2,
} from "lucide-react";
import { useExpenses } from "@/contexts/ExpenseContext";
import { Expense } from "@/types/expenses";
import { cn } from "@/lib/utils";
import { DateInput } from "@/components/ui/date-input";

interface ExpenseViewerProps {
  expense: Expense;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
}

export const ExpenseViewer: React.FC<ExpenseViewerProps> = ({
  expense,
  isOpen,
  onClose,
  onDelete,
}) => {
  const { updateExpense, categories } = useExpenses();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: expense.title,
    amount: expense.amount.toString(),
    categoryId: expense.categoryId,
    description: expense.description || "",
    location: expense.location || "",
    paymentMethod: expense.paymentMethod,
    tags: expense.tags || [],
    receiptPhoto: expense.receiptPhoto || null,
    receiptPreview: expense.receiptPhoto || null,
  });

  const [currentTag, setCurrentTag] = useState("");

  if (!isOpen) return null;

  const category = categories.find((c) => c.id === expense.categoryId);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-CA", {
      style: "currency",
      currency: "CAD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handlePhotoUpload = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData({
          ...formData,
          receiptPhoto: e.target?.result as string,
          receiptPreview: e.target?.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = () => {
    cameraInputRef.current?.click();
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const removePhoto = () => {
    setFormData({
      ...formData,
      receiptPhoto: null,
      receiptPreview: null,
    });
  };

  const addTag = () => {
    if (
      currentTag.trim() &&
      !formData.tags.includes(currentTag.trim().toLowerCase())
    ) {
      setFormData({
        ...formData,
        tags: [...formData.tags, currentTag.trim().toLowerCase()],
      });
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.amount || !formData.categoryId) {
      return;
    }

    setIsLoading(true);

    try {
      const updates: Partial<Expense> = {
        title: formData.title.trim(),
        amount: parseFloat(formData.amount),
        categoryId: formData.categoryId,
        description: formData.description.trim() || undefined,
        location: formData.location.trim() || undefined,
        paymentMethod: formData.paymentMethod,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
        receiptPhoto: formData.receiptPhoto || undefined,
      };

      updateExpense(expense.id, updates);
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating expense:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (
      onDelete &&
      confirm("Êtes-vous sûr de vouloir supprimer cette dépense ?")
    ) {
      onDelete(expense.id);
      onClose();
    }
  };

  const getPaymentMethodIcon = (method: Expense["paymentMethod"]) => {
    switch (method) {
      case "card":
        return <CreditCard className="w-4 h-4" />;
      case "cash":
        return <Banknote className="w-4 h-4" />;
      case "transfer":
        return <Smartphone className="w-4 h-4" />;
      case "other":
        return <MoreHorizontal className="w-4 h-4" />;
    }
  };

  const getPaymentMethodLabel = (method: Expense["paymentMethod"]) => {
    switch (method) {
      case "card":
        return "Carte bancaire";
      case "cash":
        return "Espèces";
      case "transfer":
        return "Virement";
      case "other":
        return "Autre";
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white dark:bg-gray-900">
      {/* Header avec navigation */}
      <div className="h-16 border-b dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onClose} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
          <div className="h-6 w-px bg-gray-300" />
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {isEditing ? "Modifier la dépense" : "Détails de la dépense"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Modifier
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                className="gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Supprimer
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditing(false);
                  // Reset form data
                  setFormData({
                    title: expense.title,
                    amount: expense.amount.toString(),
                    categoryId: expense.categoryId,
                    description: expense.description || "",
                    location: expense.location || "",
                    paymentMethod: expense.paymentMethod,
                    tags: expense.tags || [],
                    receiptPhoto: expense.receiptPhoto || null,
                    receiptPreview: expense.receiptPhoto || null,
                  });
                }}
              >
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={
                  isLoading ||
                  !formData.title.trim() ||
                  !formData.amount ||
                  !formData.categoryId
                }
                className="gap-2 bg-green-600 hover:bg-green-700"
              >
                <Save className="w-4 h-4" />
                {isLoading ? "Sauvegarde..." : "Sauvegarder"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Section Image */}
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4">
                  Photo de la facture
                </h2>
                {formData.receiptPreview ? (
                  <div className="relative">
                    <img
                      src={formData.receiptPreview}
                      alt="Facture"
                      className="w-full max-h-96 object-contain rounded-lg border shadow-sm bg-gray-50"
                    />
                    {isEditing && (
                      <Button
                        onClick={removePhoto}
                        variant="destructive"
                        size="sm"
                        className="absolute top-3 right-3"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-96 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                    {isEditing ? (
                      <div className="text-center space-y-4">
                        <div className="text-gray-500 mb-4">
                          Aucune image de facture
                        </div>
                        <div className="flex gap-3">
                          <Button
                            onClick={handleCameraCapture}
                            variant="outline"
                            className="gap-2"
                          >
                            <Camera className="w-4 h-4" />
                            Appareil photo
                          </Button>
                          <Button
                            onClick={handleFileSelect}
                            variant="outline"
                            className="gap-2"
                          >
                            <Upload className="w-4 h-4" />
                            Galerie
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500">
                        <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Aucune image de facture</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Hidden file inputs */}
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePhotoUpload(file);
                  }}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePhotoUpload(file);
                  }}
                />
              </div>
            </div>

            {/* Section Détails */}
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4">Informations</h2>
                <div className="space-y-4">
                  {/* Titre et Montant */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Titre</Label>
                      {isEditing ? (
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                          }
                          placeholder="Ex: Courses Carrefour"
                        />
                      ) : (
                        <div className="text-lg font-medium">
                          {expense.title}
                        </div>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="amount">Montant</Label>
                      {isEditing ? (
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          value={formData.amount}
                          onChange={(e) =>
                            setFormData({ ...formData, amount: e.target.value })
                          }
                          placeholder="0.00"
                        />
                      ) : (
                        <div className="text-2xl font-bold text-green-600">
                          {formatCurrency(expense.amount)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Catégorie */}
                  <div>
                    <Label htmlFor="category">Catégorie</Label>
                    {isEditing ? (
                      <Select
                        value={formData.categoryId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, categoryId: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              <div className="flex items-center gap-2">
                                <span>{cat.icon}</span>
                                <span>{cat.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      category && (
                        <Badge
                          variant="secondary"
                          className="gap-2 text-base px-3 py-1"
                          style={{
                            backgroundColor: `${category.color}20`,
                            color: category.color,
                          }}
                        >
                          <span>{category.icon}</span>
                          {category.name}
                        </Badge>
                      )
                    )}
                  </div>

                  {/* Date */}
                  <div>
                    <Label>Date</Label>
                    <div className="text-sm text-gray-600">
                      {formatDate(expense.date)}
                    </div>
                  </div>

                  {/* Moyen de paiement */}
                  <div>
                    <Label>Moyen de paiement</Label>
                    {isEditing ? (
                      <Select
                        value={formData.paymentMethod}
                        onValueChange={(value) =>
                          setFormData({
                            ...formData,
                            paymentMethod: value as Expense["paymentMethod"],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="card">
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-4 h-4" />
                              Carte bancaire
                            </div>
                          </SelectItem>
                          <SelectItem value="cash">
                            <div className="flex items-center gap-2">
                              <Banknote className="w-4 h-4" />
                              Espèces
                            </div>
                          </SelectItem>
                          <SelectItem value="transfer">
                            <div className="flex items-center gap-2">
                              <Smartphone className="w-4 h-4" />
                              Virement
                            </div>
                          </SelectItem>
                          <SelectItem value="other">
                            <div className="flex items-center gap-2">
                              <MoreHorizontal className="w-4 h-4" />
                              Autre
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="flex items-center gap-2">
                        {getPaymentMethodIcon(expense.paymentMethod)}
                        <span>
                          {getPaymentMethodLabel(expense.paymentMethod)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Lieu */}
                  <div>
                    <Label htmlFor="location">Lieu</Label>
                    {isEditing ? (
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <Input
                          id="location"
                          value={formData.location}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              location: e.target.value,
                            })
                          }
                          placeholder="Ex: Carrefour City"
                          className="pl-10"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{expense.location || "Non spécifié"}</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <Label htmlFor="description">Description</Label>
                    {isEditing ? (
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        placeholder="Notes supplémentaires..."
                        rows={3}
                      />
                    ) : (
                      <div className="text-gray-600">
                        {expense.description || "Aucune description"}
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  <div>
                    <Label>Tags</Label>
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Input
                            value={currentTag}
                            onChange={(e) => setCurrentTag(e.target.value)}
                            placeholder="Ajouter un tag..."
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addTag();
                              }
                            }}
                          />
                          <Button
                            onClick={addTag}
                            type="button"
                            variant="outline"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        {formData.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {formData.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="cursor-pointer"
                                onClick={() => removeTag(tag)}
                              >
                                {tag}
                                <X className="w-3 h-3 ml-1" />
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {expense.tags && expense.tags.length > 0 ? (
                          expense.tags.map((tag) => (
                            <Badge key={tag} variant="outline">
                              {tag}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-gray-500">Aucun tag</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Métadonnées */}
                  <div className="pt-4 border-t space-y-2">
                    <div className="text-xs text-gray-500">
                      Créé le{" "}
                      {expense.createdAt.toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    {expense.updatedAt.getTime() !==
                      expense.createdAt.getTime() && (
                      <div className="text-xs text-gray-500">
                        Modifié le{" "}
                        {expense.updatedAt.toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
