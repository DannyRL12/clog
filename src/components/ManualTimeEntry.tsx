import { useState } from "react";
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
import { TimeSelector } from "@/components/ui/time-selector";
import { DateInput } from "@/components/ui/date-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Clock, Plus, Calendar } from "lucide-react";
import { TimeEntry } from "@/types";
import { mockJiraTasks } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { showSuccessAlert, showErrorAlert } from "@/lib/alerts";

interface ManualTimeEntryProps {
  onEntryAdded?: (entry: TimeEntry) => void;
}

export function ManualTimeEntry({ onEntryAdded }: ManualTimeEntryProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [note, setNote] = useState("");
  const [selectedJiraTask, setSelectedJiraTask] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { getCategories } = useTaskCategories();
  const { addManualEntry } = useTimeTracking();

  const validateTimeInput = (start: string, end: string): boolean => {
    if (!start || !end) {
      showErrorAlert("Erreur", "Veuillez saisir une heure de début et de fin.");
      return false;
    }

    const startDate = new Date(`${selectedDate}T${start}`);
    const endDate = new Date(`${selectedDate}T${end}`);

    if (startDate >= endDate) {
      showErrorAlert(
        "Erreur",
        "L'heure de fin doit être postérieure à l'heure de début.",
      );
      return false;
    }

    const duration = endDate.getTime() - startDate.getTime();
    const maxDuration = 12 * 60 * 60 * 1000; // 12 heures

    if (duration > maxDuration) {
      showErrorAlert(
        "Erreur",
        "La durée de la session ne peut pas dépasser 12 heures.",
      );
      return false;
    }

    return true;
  };

  const calculateDuration = (start: string, end: string): number => {
    const startDate = new Date(`${selectedDate}T${start}`);
    const endDate = new Date(`${selectedDate}T${end}`);
    return endDate.getTime() - startDate.getTime();
  };

  const handleSubmit = async () => {
    if (!validateTimeInput(startTime, endTime)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const startDateTime = new Date(`${selectedDate}T${startTime}`);
      const endDateTime = new Date(`${selectedDate}T${endTime}`);
      const duration = calculateDuration(startTime, endTime);

      const manualEntry: Partial<TimeEntry> = {
        userId: "user-1",
        startTime: startDateTime,
        endTime: endDateTime,
        duration: duration,
        note: note.trim() || undefined,
        jiraTaskId: selectedJiraTask || undefined,
        jiraTaskTitle: selectedJiraTask
          ? mockJiraTasks.find((task) => task.id === selectedJiraTask)?.key +
            " - " +
            mockJiraTasks.find((task) => task.id === selectedJiraTask)?.summary
          : undefined,
        categoryId: selectedCategory || undefined,
        status: "completed" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Ajouter l'entrée via le contexte
      const addedEntry = addManualEntry(manualEntry);

      // Réinitialiser le formulaire
      setStartTime("");
      setEndTime("");
      setSelectedDate(new Date().toISOString().split("T")[0]);
      setNote("");
      setSelectedJiraTask("");
      setSelectedCategory("");
      setIsModalOpen(false);

      // Callback si fourni
      if (onEntryAdded && addedEntry) {
        onEntryAdded(addedEntry);
      }

      showSuccessAlert(
        "Session ajoutée",
        "La session manuelle a été ajoutée avec succès à votre historique.",
      );
    } catch (error) {
      console.error("Erreur lors de l'ajout de la session manuelle:", error);
      showErrorAlert(
        "Erreur",
        "Une erreur est survenue lors de l'ajout de la session.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStartTime("");
    setEndTime("");
    setSelectedDate(new Date().toISOString().split("T")[0]);
    setNote("");
    setSelectedJiraTask("");
    setSelectedCategory("");
  };

  const formatDurationPreview = (): string => {
    if (!startTime || !endTime) return "00:00";

    try {
      const duration = calculateDuration(startTime, endTime);
      const hours = Math.floor(duration / (1000 * 60 * 60));
      const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
    } catch {
      return "00:00";
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DialogTrigger asChild>
        <Card className="border-dashed border-2 border-gray-300 hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="w-full h-20 flex flex-col gap-2 text-gray-600 hover:text-primary transition-colors items-center justify-center">
              <Plus className="w-8 h-8" />
              <span className="text-sm font-medium">
                Ajouter une session manuelle
              </span>
              <span className="text-xs text-gray-500">
                Entrez une heure de début et de fin
              </span>
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Ajouter une session manuelle
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {/* Date */}
          <div>
            <Label htmlFor="manual-date">Date</Label>
            <DateInput
              id="manual-date"
              value={selectedDate}
              onChange={setSelectedDate}
              placeholder="Sélectionner la date de la session"
              max={new Date().toISOString().split("T")[0]}
            />
          </div>

          {/* Heures de début et fin */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start-time">Heure de début</Label>
              <TimeSelector
                id="start-time"
                value={startTime}
                onChange={setStartTime}
                placeholder="Sélectionner l'heure de début"
              />
            </div>
            <div>
              <Label htmlFor="end-time">Heure de fin</Label>
              <TimeSelector
                id="end-time"
                value={endTime}
                onChange={setEndTime}
                placeholder="Sélectionner l'heure de fin"
              />
            </div>
          </div>

          {/* Aperçu de la durée */}
          {startTime && endTime && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Durée: {formatDurationPreview()}
                </span>
              </div>
            </div>
          )}

          {/* Tâche Jira */}
          <div>
            <Label htmlFor="manual-jira-task">Tâche Jira (optionnel)</Label>
            <Select
              value={selectedJiraTask}
              onValueChange={setSelectedJiraTask}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une tâche..." />
              </SelectTrigger>
              <SelectContent>
                {mockJiraTasks.map((task) => (
                  <SelectItem key={task.id} value={task.id}>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {task.key}
                      </Badge>
                      <span className="truncate">{task.summary}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Catégorie */}
          <div>
            <Label htmlFor="manual-category">Catégorie (optionnel)</Label>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une catégorie..." />
              </SelectTrigger>
              <SelectContent>
                {getCategories().map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Note */}
          <div>
            <Label htmlFor="manual-note">Note (optionnel)</Label>
            <Textarea
              id="manual-note"
              placeholder="Décrivez le travail effectué..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !startTime || !endTime}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white"
            >
              {isSubmitting ? "Ajout en cours..." : "Ajouter la session"}
            </Button>
            <Button
              onClick={() => {
                resetForm();
                setIsModalOpen(false);
              }}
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
}
