import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Pause, Clock, Square, ExternalLink, Tag } from "lucide-react";
import { TimeEntry } from "@/types";
import { formatDuration, formatTime, mockJiraTasks } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { cn } from "@/lib/utils";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { useLanguage } from "@/contexts/LanguageContext";

interface TimeTrackerProps {
  onTimeEntryCreate?: (entry: TimeEntry) => void;
  onTimeEntryUpdate?: (entry: TimeEntry) => void;
}

export function TimeTracker({
  onTimeEntryCreate,
  onTimeEntryUpdate,
}: TimeTrackerProps) {
  const { t } = useLanguage();
  const [note, setNote] = useState("");
  const [selectedJiraTask, setSelectedJiraTask] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const { getCategories } = useTaskCategories();

  const {
    currentEntry,
    pausedEntry,
    isTracking,
    isPaused,
    getCurrentDuration,
    startNewSession,
    pauseCurrentSession,
    resumePausedSession,
    stopCurrentSession,
  } = useTimeTracking();

  // DÉMARRER une nouvelle session - ATOMIQUE
  const handleStartTracking = () => {
    // Validation d'état
    if (isTracking || currentEntry || isPaused || pausedEntry) {
      console.error("❌ Une session est déjà active");
      return;
    }

    const sessionData = {
      userId: "user-1",
      note: note.trim(),
      jiraTaskId: selectedJiraTask || undefined,
      jiraTaskTitle: selectedJiraTask
        ? mockJiraTasks.find((task) => task.id === selectedJiraTask)?.key +
          " - " +
          mockJiraTasks.find((task) => task.id === selectedJiraTask)?.summary
        : undefined,
      categoryId: selectedCategory || undefined,
    };

    console.log("🚀 Démarrage session avec:", sessionData);
    startNewSession(sessionData);
  };

  // PAUSE session actuelle
  const handlePauseSession = () => {
    if (!isTracking || !currentEntry) {
      console.error("❌ Aucune session active à pauser");
      return;
    }
    pauseCurrentSession();
  };

  // REPRENDRE session en pause
  const handleResumeSession = () => {
    if (!isPaused || !pausedEntry) {
      console.error("❌ Aucune session en pause à reprendre");
      return;
    }

    // Restaurer les champs du formulaire
    setNote(pausedEntry.note || "");
    setSelectedJiraTask(pausedEntry.jiraTaskId || "");
    setSelectedCategory(pausedEntry.categoryId || "");

    resumePausedSession();
  };

  // ARRÊTER session (active ou en pause)
  const handleStopSession = () => {
    if (!currentEntry && !pausedEntry) {
      console.error("❌ Aucune session à arrêter");
      return;
    }

    stopCurrentSession();

    // Nettoyer le formulaire
    setNote("");
    setSelectedJiraTask("");
    setSelectedCategory("");
  };

  const selectedTask = mockJiraTasks.find(
    (task) => task.id === selectedJiraTask,
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Suivi du temps
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* SESSION ACTIVE - Affichage temps réel */}
        {isTracking && currentEntry && !isPaused && (
          <div
            className="p-6 rounded-lg border-2"
            style={{
              backgroundColor: currentEntry.categoryId
                ? (() => {
                    const category = getCategories().find(
                      (c) => c.id === currentEntry.categoryId,
                    );
                    if (category) {
                      const hex = category.color.replace("#", "");
                      const r = parseInt(hex.substr(0, 2), 16);
                      const g = parseInt(hex.substr(2, 2), 16);
                      const b = parseInt(hex.substr(4, 2), 16);
                      // Check if dark mode
                      const isDark =
                        document.documentElement.classList.contains("dark");
                      return isDark
                        ? `rgba(${Math.max(0, r - 50)}, ${Math.max(0, g - 20)}, ${Math.max(0, b - 50)}, 0.3)`
                        : `rgba(${r}, ${g}, ${b}, 0.1)`;
                    }
                    // Check if dark mode for fallback
                    const isDark =
                      document.documentElement.classList.contains("dark");
                    return isDark
                      ? "rgba(34, 197, 94, 0.15)"
                      : "rgb(240, 253, 244)"; // green-500/15 dark, green-50 light
                  })()
                : (() => {
                    const isDark =
                      document.documentElement.classList.contains("dark");
                    return isDark
                      ? "rgba(34, 197, 94, 0.15)"
                      : "rgb(240, 253, 244)";
                  })(),
              borderColor: currentEntry.categoryId
                ? (() => {
                    const category = getCategories().find(
                      (c) => c.id === currentEntry.categoryId,
                    );
                    return category ? category.color : "#22c55e";
                  })()
                : "#22c55e", // green-500 fallback
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full animate-pulse"
                  style={{
                    backgroundColor: currentEntry.categoryId
                      ? (() => {
                          const category = getCategories().find(
                            (c) => c.id === currentEntry.categoryId,
                          );
                          return category ? category.color : "#22c55e";
                        })()
                      : "#22c55e", // green-500 fallback
                  }}
                />
                <span
                  className="text-sm font-medium"
                  style={{
                    color: currentEntry.categoryId
                      ? (() => {
                          const category = getCategories().find(
                            (c) => c.id === currentEntry.categoryId,
                          );
                          return category ? category.color : "#15803d";
                        })()
                      : "#15803d", // green-700 fallback
                  }}
                >
                  Active
                </span>
              </div>
              <Badge variant="outline" className="bg-white">
                Démarrée à {formatTime(currentEntry.startTime)}
              </Badge>
            </div>

            <div className="text-center mb-4">
              <div className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                {formatDuration(getCurrentDuration(), true)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Temps écoulé
              </div>
            </div>

            {currentEntry.jiraTaskTitle && (
              <button
                className="flex items-center gap-2 p-3 bg-white dark:bg-gray-800 rounded-lg w-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors mb-3 border border-gray-200 dark:border-gray-600"
                onClick={() => {
                  const jiraKey = currentEntry.jiraTaskTitle?.split(" - ")[0];
                  window.open(
                    `https://your-company.atlassian.net/browse/${jiraKey}`,
                    "_blank",
                  );
                }}
              >
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span className="text-sm font-medium text-left flex-1 text-gray-900 dark:text-gray-100">
                  {currentEntry.jiraTaskTitle}
                </span>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </button>
            )}

            {currentEntry.note && (
              <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {currentEntry.note}
                </p>
              </div>
            )}

            {/* Boutons de contrôle */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button
                onClick={handlePauseSession}
                variant="outline"
                size="lg"
                className="h-12 gap-2 border-orange-500 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30"
              >
                <Pause className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <span className="text-orange-600 dark:text-orange-400">
                  Pause
                </span>
              </Button>
              <Button
                onClick={handleStopSession}
                size="lg"
                className="h-12 gap-2 bg-red-500 hover:bg-red-600"
              >
                <Square className="w-4 h-4" />
                Arrêter
              </Button>
            </div>
          </div>
        )}

        {/* SESSION EN PAUSE */}
        {isPaused && pausedEntry && !isTracking && (
          <div
            className="p-6 rounded-lg border-2"
            style={{
              backgroundColor: pausedEntry.categoryId
                ? (() => {
                    const category = getCategories().find(
                      (c) => c.id === pausedEntry.categoryId,
                    );
                    if (category) {
                      const hex = category.color.replace("#", "");
                      const r = parseInt(hex.substr(0, 2), 16);
                      const g = parseInt(hex.substr(2, 2), 16);
                      const b = parseInt(hex.substr(4, 2), 16);
                      // Check if dark mode
                      const isDark =
                        document.documentElement.classList.contains("dark");
                      return isDark
                        ? `rgba(${Math.max(0, r - 30)}, ${Math.max(0, g - 30)}, ${Math.max(0, b - 50)}, 0.3)`
                        : `rgba(${r}, ${g}, ${b}, 0.1)`;
                    }
                    // Check if dark mode for fallback
                    const isDark =
                      document.documentElement.classList.contains("dark");
                    return isDark
                      ? "rgba(251, 146, 60, 0.15)"
                      : "rgb(255, 237, 213)"; // orange-400/15 dark, orange-50 light
                  })()
                : (() => {
                    const isDark =
                      document.documentElement.classList.contains("dark");
                    return isDark
                      ? "rgba(251, 146, 60, 0.15)"
                      : "rgb(255, 237, 213)";
                  })(),
              borderColor: pausedEntry.categoryId
                ? (() => {
                    const category = getCategories().find(
                      (c) => c.id === pausedEntry.categoryId,
                    );
                    return category ? category.color : "#f97316";
                  })()
                : "#f97316", // orange-500 fallback
            }}
          >
            <div className="flex items-center gap-2 text-orange-800 mb-3">
              <Pause className="w-4 h-4" />
              <span className="font-medium">Session en pause</span>
            </div>
            <div className="text-center mb-4">
              <div className="text-3xl font-bold text-gray-900">
                {formatDuration(pausedEntry.duration || 0, true)}
              </div>
              <div className="text-sm text-gray-600 mt-1">Temps accumulé</div>
            </div>

            {pausedEntry.jiraTaskTitle && (
              <p className="text-sm text-orange-700 dark:text-orange-400 mb-2">
                Tâche: {pausedEntry.jiraTaskTitle}
              </p>
            )}

            {pausedEntry.note && (
              <div className="mb-4 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {pausedEntry.note}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={handleResumeSession}
                size="lg"
                variant="outline"
                className="h-12 gap-2 border-green-600 dark:border-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-800/40 text-green-700 dark:text-green-300"
              >
                <Play className="w-4 h-4" />
                Reprendre
              </Button>
              <Button
                onClick={handleStopSession}
                size="lg"
                className="h-12 gap-2 bg-red-500 hover:bg-red-600 text-white"
              >
                <Square className="w-4 h-4" />
                Arrêter
              </Button>
            </div>
          </div>
        )}

        {/* FORMULAIRE NOUVEAU SESSION */}
        {!isTracking && !isPaused && !currentEntry && !pausedEntry && (
          <div className="space-y-4">
            <div className="grid gap-4">
              {/* Tâche Jira */}
              <div>
                <Label htmlFor="jira-task">Tâche Jira (optionnel)</Label>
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
                <Label htmlFor="category">Catégorie (optionnel)</Label>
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
                <Label htmlFor="note">Note (optionnel)</Label>
                <Textarea
                  id="note"
                  placeholder="Décrivez ce sur quoi vous travaillez..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            {/* Bouton démarrer */}
            <Button
              onClick={handleStartTracking}
              size="lg"
              variant="outline"
              className="w-full h-14 text-lg font-semibold gap-2 border-green-600 dark:border-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-800/40 text-green-700 dark:text-green-300"
            >
              <Play className="w-5 h-5" />
              Démarrer une session
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
