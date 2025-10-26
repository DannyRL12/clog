import { Layout } from "@/components/Layout";
import { TimeTracker } from "@/components/TimeTracker";
import { SessionCard } from "@/components/SessionCard";
import { StatsCards } from "@/components/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Calendar } from "lucide-react";
import { TimeEntry } from "@/types";
import { formatDate, formatTime, formatDuration } from "@/lib/timeTracking";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  showConfirmAlert,
  showEditDialog,
  showSuccessAlert,
} from "@/lib/alerts";
import { ActiveSessionCard } from "@/components/ActiveSessionCard";
import { ManualTimeEntry } from "@/components/ManualTimeEntry";

export default function Dashboard() {
  const { t } = useLanguage();
  const {
    entries,
    currentEntry,
    pausedEntry,
    isTracking,
    isPaused,
    todayTotal,
    weekTotal,
    monthTotal,
    getCurrentDuration,
    updateEntry,
    refreshData,
  } = useTimeTracking();

  // Filter today's entries (exclude deleted ones and active/paused sessions)
  const todayEntries = entries
    .filter(
      (entry) =>
        entry.status !== "deleted" &&
        entry.status !== "active" &&
        entry.status !== "paused" &&
        new Date(entry.startTime).toDateString() === new Date().toDateString(),
    )
    .sort(
      (a, b) =>
        new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
    );

  const handleTimeEntryCreate = (entry: TimeEntry) => {
    // Le TimeTracker gère maintenant tout de manière atomique
  };

  const handleTimeEntryUpdate = (entry: TimeEntry) => {
    updateEntry(entry);
  };
  const handleEditEntry = async (entry: TimeEntry) => {
    const result = await showEditDialog(
      "Modifier la note de la session",
      entry.note || "",
      "Ajoutez ou modifiez la note pour cette session...",
    );

    if (result.isConfirmed && result.value !== undefined) {
      const updatedEntry = {
        ...entry,
        note: result.value,
        updatedAt: new Date(),
      };
      updateEntry(updatedEntry);
      showSuccessAlert(
        "Note mise à jour",
        "La note de la session a été modifiée avec succès.",
      );
    }
  };

  const handleDeleteEntry = async (entry: TimeEntry) => {
    const result = await showConfirmAlert(
      "Supprimer la session",
      "Êtes-vous sûr de vouloir supprimer cette session ? Cette action est irréversible.",
    );

    if (result.isConfirmed) {
      updateEntry({ ...entry, status: "deleted" as any });
      showSuccessAlert(
        "Session supprimée",
        "La session a été supprimée avec succès.",
      );
    }
  };

  const handleDuplicateEntry = (entry: TimeEntry) => {
    // TODO: Implémenter la duplication via la nouvelle API si nécessaire
    showSuccessAlert(
      "Fonctionnalité temporairement désactivée",
      "La duplication sera disponible prochainement.",
    );
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t("timeTracking")}
            </h1>
            <p className="text-gray-600 mt-1">
              {formatDate(new Date())} • Gérez votre temps efficacement
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshData}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            {t("refresh")}
          </Button>
        </div>

        {/* Stats Cards */}
        <StatsCards
          todayTotal={todayTotal}
          weekTotal={weekTotal}
          monthTotal={monthTotal}
          isTracking={isTracking}
        />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Time Tracker */}
          <div className="space-y-6">
            <TimeTracker
              onTimeEntryCreate={handleTimeEntryCreate}
              onTimeEntryUpdate={handleTimeEntryUpdate}
            />
            <ManualTimeEntry />
          </div>

          {/* Today's Sessions */}
          <div className="space-y-6">
            <Card className="flex flex-col h-fit">
              <CardHeader className="flex-shrink-0">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Sessions d'aujourd'hui
                  {todayEntries.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {todayEntries.length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden">
                {/* Active session - always visible at top */}
                {(isTracking || isPaused) && (
                  <div className="mb-4">
                    <ActiveSessionCard />
                  </div>
                )}

                {/* Scrollable sessions container */}
                <div
                  className="space-y-4 overflow-y-auto scrollbar-thin scrollbar-track-gray-100 scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400
                           max-h-[300px] sm:max-h-[320px] lg:max-h-[340px] xl:max-h-[360px]
                           min-h-[180px] sm:min-h-[200px]"
                >
                  {/* Completed sessions */}
                  {todayEntries.length > 0 ? (
                    todayEntries.map((entry) => (
                      <SessionCard
                        key={entry.id}
                        entry={entry}
                        onEdit={handleEditEntry}
                        onDelete={handleDeleteEntry}
                        onDuplicate={handleDuplicateEntry}
                      />
                    ))
                  ) : !isTracking && !isPaused ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {t("noSessionsYet")}
                      </h3>
                      <p className="text-gray-500">
                        Commencez à tracker votre temps pour voir vos sessions
                        ici.
                      </p>
                    </div>
                  ) : null}
                </div>

                {/* Scroll indicator when content overflows */}
                {todayEntries.length > 3 && (
                  <div className="mt-2 text-center">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      ↕ Faites défiler pour voir plus de sessions
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activity */}
        {entries.length > todayEntries.length && (
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {entries
                  .filter(
                    (entry) =>
                      entry.status !== "deleted" &&
                      !todayEntries.includes(entry),
                  )
                  .slice(0, 6)
                  .map((entry) => (
                    <SessionCard
                      key={entry.id}
                      entry={entry}
                      onEdit={handleEditEntry}
                      onDelete={handleDeleteEntry}
                      onDuplicate={handleDuplicateEntry}
                      className="hover:scale-105 transition-transform"
                    />
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
