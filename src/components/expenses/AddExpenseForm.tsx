import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  Plus,
  Upload,
  X,
  MapPin,
  CreditCard,
  Banknote,
  Smartphone,
  MoreHorizontal,
} from "lucide-react";
import { useExpenses } from "@/contexts/ExpenseContext";
import { Expense } from "@/types/expenses";
import { cn } from "@/lib/utils";
import { DateInput } from "@/components/ui/date-input";

interface AddExpenseFormProps {
  trigger?: React.ReactNode;
}

export const AddExpenseForm: React.FC<AddExpenseFormProps> = ({ trigger }) => {
  const { addExpense, categories } = useExpenses();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    categoryId: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
    location: "",
    paymentMethod: "card" as Expense["paymentMethod"],
    tags: [] as string[],
    receiptPhoto: null as File | null,
    receiptPreview: null as string | null,
  });

  const [currentTag, setCurrentTag] = useState("");

  const resetForm = () => {
    setFormData({
      title: "",
      amount: "",
      categoryId: "",
      date: new Date().toISOString().split("T")[0],
      description: "",
      location: "",
      paymentMethod: "card",
      tags: [],
      receiptPhoto: null,
      receiptPreview: null,
    });
    setCurrentTag("");
  };

  const handlePhotoUpload = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData({
          ...formData,
          receiptPhoto: file,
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

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.amount || !formData.categoryId) {
      return;
    }

    setIsLoading(true);

    try {
      let receiptPhotoUrl = undefined;

      // In a real app, you would upload the photo to a server or cloud storage
      // For demo purposes, we'll use the base64 data URL
      if (formData.receiptPhoto && formData.receiptPreview) {
        receiptPhotoUrl = formData.receiptPreview;
      }

      const expenseData: Omit<Expense, "id" | "createdAt" | "updatedAt"> = {
        title: formData.title.trim(),
        amount: parseFloat(formData.amount),
        categoryId: formData.categoryId,
        date: new Date(formData.date),
        description: formData.description.trim() || undefined,
        location: formData.location.trim() || undefined,
        paymentMethod: formData.paymentMethod,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
        receiptPhoto: receiptPhotoUrl,
      };

      addExpense(expenseData);
      setIsOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error adding expense:", error);
    } finally {
      setIsLoading(false);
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2 bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4" />
            Nouvelle dépense
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-green-600" />
            Ajouter une dépense
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Photo Section */}
          <div>
            <Label className="text-base font-medium mb-3 block">
              Photo de la facture (optionnel)
            </Label>
            {formData.receiptPreview ? (
              <div className="relative">
                <img
                  src={formData.receiptPreview}
                  alt="Aperçu de la facture"
                  className="w-full max-h-64 object-cover rounded-lg border"
                />
                <Button
                  onClick={removePhoto}
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleCameraCapture}
                  variant="outline"
                  className="h-32 flex-col gap-2 border-dashed"
                >
                  <Camera className="w-8 h-8 text-gray-400" />
                  <span className="text-sm">Prendre une photo</span>
                </Button>
                <Button
                  onClick={handleFileSelect}
                  variant="outline"
                  className="h-32 flex-col gap-2 border-dashed"
                >
                  <Upload className="w-8 h-8 text-gray-400" />
                  <span className="text-sm">Choisir une image</span>
                </Button>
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

          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Titre *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Ex: Courses Carrefour"
              />
            </div>
            <div>
              <Label htmlFor="amount">Montant *</Label>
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
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Catégorie *</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) =>
                  setFormData({ ...formData, categoryId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <span>{category.icon}</span>
                        <span>{category.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {/* Date field hidden for creation */}
          </div>

          {/* Payment Method */}
          <div>
            <Label htmlFor="paymentMethod">Moyen de paiement</Label>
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
          </div>

          {/* Additional Info */}
          <div>
            <Label htmlFor="location">Lieu (optionnel)</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="Ex: Carrefour City"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description (optionnel)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Notes supplémentaires..."
              rows={3}
            />
          </div>

          {/* Tags */}
          <div>
            <Label htmlFor="tags">Tags (optionnel)</Label>
            <div className="flex gap-2 mb-2">
              <Input
                id="tags"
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
              <Button onClick={addTag} type="button" variant="outline">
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

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSubmit}
              disabled={
                isLoading ||
                !formData.title.trim() ||
                !formData.amount ||
                !formData.categoryId
              }
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isLoading ? "Ajout en cours..." : "Ajouter la dépense"}
            </Button>
            <Button
              onClick={() => setIsOpen(false)}
              variant="outline"
              className="flex-1"
            >
              Annuler
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
