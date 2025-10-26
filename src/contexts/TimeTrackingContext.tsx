import React, { createContext, useContext, useState, useEffect } from "react";
import { TimeEntry, TimeTrackingState } from "@/types";
import {
  mockEntries,
  getTodayTotal,
  getWeekTotal,
  getMonthTotal,
} from "@/lib/timeTracking";

interface TimeTrackingContextValue {
  entries: TimeEntry[];
  currentEntry: TimeEntry | null;
  pausedEntry: TimeEntry | null;
  isTracking: boolean;
  isPaused: boolean;
  todayTotal: number;
  weekTotal: number;
  monthTotal: number;
  getCurrentDuration: () => number;
  startNewSession: (
    entry: Omit<
      TimeEntry,
      "id" | "status" | "createdAt" | "updatedAt" | "startTime"
    >,
  ) => void;
  pauseCurrentSession: () => void;
  resumePausedSession: () => void;
  stopCurrentSession: () => void;
  updateEntry: (entry: TimeEntry) => void;
  refreshData: () => void;
  addManualEntry: (entry: Partial<TimeEntry>) => TimeEntry | null;
}

const TimeTrackingContext = createContext<TimeTrackingContextValue | undefined>(
  undefined,
);

export const useTimeTracking = () => {
  const context = useContext(TimeTrackingContext);
  if (!context) {
    throw new Error(
      "useTimeTracking must be used within a TimeTrackingProvider",
    );
  }
  return context;
};

interface TimeTrackingProviderProps {
  children: React.ReactNode;
}

export const TimeTrackingProvider: React.FC<TimeTrackingProviderProps> = ({
  children,
}) => {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [pausedEntry, setPausedEntry] = useState<TimeEntry | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Timer effect - UNIQUEMENT pour les sessions actives
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTracking && currentEntry && !isPaused) {
      interval = setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking, currentEntry, isPaused]);

  // Calcul de durée actuelle - SEULEMENT pour session en cours
  const getCurrentDuration = (): number => {
    if (!currentEntry || !isTracking || isPaused) return 0;
    const now = currentTime.getTime();
    const start = currentEntry.startTime.getTime();
    return Math.max(0, now - start);
  };

  // Calculate stats
  const todayTotal = getTodayTotal(entries);
  const weekTotal = getWeekTotal(entries);
  const monthTotal = getMonthTotal(entries);

  // NOUVELLE LOGIQUE - Démarrer une session (ATOMIQUE)
  const startNewSession = (
    sessionData: Omit<
      TimeEntry,
      "id" | "status" | "createdAt" | "updatedAt" | "startTime"
    >,
  ) => {
    // VERIFIER qu'aucune session n'est active
    if (isTracking || currentEntry || isPaused || pausedEntry) {
      console.error(
        "❌ Tentative de démarrage alors qu'une session est déjà active",
      );
      return;
    }

    const now = new Date();
    const newSession: TimeEntry = {
      ...sessionData,
      id: `session-${now.getTime()}-${Math.random().toString(36).substring(2, 9)}`,
      startTime: now,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    console.log("✅ Démarrage nouvelle session:", newSession.id);

    // ATOMIQUE - Une seule opération
    setCurrentEntry(newSession);
    setIsTracking(true);
    setPausedEntry(null);
    setIsPaused(false);

    // Ajouter à la liste SEULEMENT si pas déjà présente
    setEntries((prev) => {
      const exists = prev.some((e) => e.id === newSession.id);
      if (exists) {
        console.warn("⚠️ Session déjà présente dans entries");
        return prev;
      }

      // SUPPRIMER toutes les sessions à 0 ou invalides avant d'ajouter la nouvelle
      const cleanedEntries = prev.filter((entry) => {
        const isValid =
          entry.status === "completed" && entry.duration && entry.duration > 0;
        if (!isValid && entry.status === "completed") {
          console.log(
            "🗑️ Suppression session invalide:",
            entry.id,
            "durée:",
            entry.duration,
          );
        }
        return entry.status === "active" || isValid;
      });

      return [newSession, ...cleanedEntries];
    });
  };

  // PAUSE session actuelle
  const pauseCurrentSession = () => {
    if (!isTracking || !currentEntry) {
      console.error("❌ Aucune session active à mettre en pause");
      return;
    }

    const pauseTime = new Date();
    const currentDuration =
      pauseTime.getTime() - currentEntry.startTime.getTime();

    const pausedSessionEntry = {
      ...currentEntry,
      duration: currentDuration,
      updatedAt: pauseTime,
    };

    console.log(
      "⏸️ Pause session:",
      pausedSessionEntry.id,
      "durée:",
      currentDuration,
    );

    setPausedEntry(pausedSessionEntry);
    setCurrentEntry(null);
    setIsTracking(false);
    setIsPaused(true);

    // Mettre à jour dans entries
    setEntries((prev) =>
      prev.map((e) =>
        e.id === pausedSessionEntry.id ? pausedSessionEntry : e,
      ),
    );
  };

  // REPRENDRE session en pause
  const resumePausedSession = () => {
    if (!isPaused || !pausedEntry) {
      console.error("❌ Aucune session en pause à reprendre");
      return;
    }

    const resumeTime = new Date();

    // GARDER le startTime original et la durée accumulée
    const resumedEntry = {
      ...pausedEntry,
      // Conserver le startTime original et ajuster pour que getCurrentDuration fonctionne
      startTime: new Date(resumeTime.getTime() - (pausedEntry.duration || 0)),
      updatedAt: resumeTime,
    };

    console.log(
      "▶️ Reprise session:",
      resumedEntry.id,
      "durée accumulée:",
      pausedEntry.duration,
    );

    setCurrentEntry(resumedEntry);
    setPausedEntry(null);
    setIsTracking(true);
    setIsPaused(false);

    // Mettre à jour dans entries
    setEntries((prev) =>
      prev.map((e) => (e.id === resumedEntry.id ? resumedEntry : e)),
    );
  };

  // ARRETER session (actuelle ou en pause)
  const stopCurrentSession = () => {
    const sessionToStop = currentEntry || pausedEntry;

    if (!sessionToStop) {
      console.error("❌ Aucune session à arrêter");
      return;
    }

    const endTime = new Date();
    let finalDuration = 0;

    if (currentEntry && isTracking) {
      // Session active - calculer durée depuis le début
      finalDuration = endTime.getTime() - currentEntry.startTime.getTime();
    } else if (pausedEntry) {
      // Session en pause - utiliser durée déjà calculée
      finalDuration = pausedEntry.duration || 0;
    }

    // MINIMUM 1 seconde pour éviter les sessions 0s
    if (finalDuration < 1000) {
      finalDuration = 1000;
    }

    const completedEntry: TimeEntry = {
      ...sessionToStop,
      endTime,
      duration: finalDuration,
      status: "completed",
      updatedAt: endTime,
    };

    console.log(
      "⏹️ Arrêt session:",
      completedEntry.id,
      "durée finale:",
      finalDuration,
      "ms",
    );

    // RESET complet de l'état
    setCurrentEntry(null);
    setIsTracking(false);
    setPausedEntry(null);
    setIsPaused(false);

    // Mettre à jour dans entries
    setEntries((prev) =>
      prev.map((e) => (e.id === completedEntry.id ? completedEntry : e)),
    );
  };

  const updateEntry = (entry: TimeEntry) => {
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? entry : e)));
  };

  const refreshData = () => {
    setEntries((prev) => [...prev]);
  };

  // AJOUTER une session manuelle complète
  const addManualEntry = (entryData: Partial<TimeEntry>): TimeEntry | null => {
    try {
      if (!entryData.startTime || !entryData.endTime || !entryData.duration) {
        console.error("❌ Données manquantes pour la session manuelle");
        return null;
      }

      const now = new Date();
      const manualEntry: TimeEntry = {
        id: `manual-${now.getTime()}-${Math.random().toString(36).substring(2, 9)}`,
        userId: "user-1",
        startTime: entryData.startTime,
        endTime: entryData.endTime,
        duration: entryData.duration,
        note: entryData.note || undefined,
        jiraTaskId: entryData.jiraTaskId || undefined,
        jiraTaskTitle: entryData.jiraTaskTitle || undefined,
        categoryId: entryData.categoryId || undefined,
        status: "completed",
        createdAt: now,
        updatedAt: now,
      };

      console.log("➕ Ajout session manuelle:", manualEntry.id);

      // Ajouter à la liste des entries
      setEntries((prev) => {
        // Trier par date de début (plus récente en premier)
        const newEntries = [manualEntry, ...prev];
        return newEntries.sort(
          (a, b) =>
            new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
        );
      });

      return manualEntry;
    } catch (error) {
      console.error("Erreur lors de l'ajout de la session manuelle:", error);
      return null;
    }
  };

  // CHARGEMENT des données au démarrage
  useEffect(() => {
    const stored = localStorage.getItem("chronolog-entries");

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const entriesWithDates = parsed.map((entry: any) => ({
          ...entry,
          startTime: new Date(entry.startTime),
          endTime: entry.endTime ? new Date(entry.endTime) : undefined,
          createdAt: new Date(entry.createdAt),
          updatedAt: new Date(entry.updatedAt),
        }));

        // NETTOYER les sessions "active" orphelines au chargement
        const cleanedEntries = entriesWithDates.map((entry: TimeEntry) => {
          if (entry.status === "active") {
            console.log("🧹 Nettoyage session active orpheline:", entry.id);
            return {
              ...entry,
              status: "completed" as const,
              endTime: entry.endTime || new Date(),
              duration: entry.duration || 1000, // minimum 1s
              updatedAt: new Date(),
            };
          }
          return entry;
        });

        setEntries(cleanedEntries);
      } catch (error) {
        console.error("Erreur chargement entries:", error);
        setEntries(mockEntries);
      }
    } else {
      setEntries(mockEntries);
    }

    // PAS de restauration de session active - toujours repartir à zéro
    console.log("🔄 Démarrage application - aucune session active");
  }, []);

  // SAUVEGARDE automatique
  useEffect(() => {
    localStorage.setItem("chronolog-entries", JSON.stringify(entries));
  }, [entries]);

  const value: TimeTrackingContextValue = {
    entries,
    currentEntry,
    pausedEntry,
    isTracking,
    isPaused,
    todayTotal,
    weekTotal,
    monthTotal,
    getCurrentDuration,
    startNewSession,
    pauseCurrentSession,
    resumePausedSession,
    stopCurrentSession,
    updateEntry,
    refreshData,
    addManualEntry,
  };

  return (
    <TimeTrackingContext.Provider value={value}>
      {children}
    </TimeTrackingContext.Provider>
  );
};
