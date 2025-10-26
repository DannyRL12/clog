import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SessionCard } from "@/components/SessionCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  History as HistoryIcon,
  Filter,
  Download,
  Search,
  Calendar as CalendarIcon,
  X,
} from "lucide-react";
import { TimeEntry } from "@/types";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { formatDate, formatDuration, mockJiraTasks } from "@/lib/timeTracking";
import {
  showEditDialog,
  showConfirmAlert,
  showSuccessAlert,
} from "@/lib/alerts";
import { cn } from "@/lib/utils";
import { ActiveSessionCard } from "@/components/ActiveSessionCard";

export default function History() {
  const { entries, updateEntry, currentEntry, isTracking, isPaused } =
    useTimeTracking();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);

  // Filter entries (exclude deleted ones)
  const filteredEntries = useMemo(() => {
    return entries
      .filter((entry) => entry.status !== "deleted")
      .filter((entry) => {
        // Search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          return (
            entry.note?.toLowerCase().includes(searchLower) ||
            entry.jiraTaskTitle?.toLowerCase().includes(searchLower)
          );
        }
        return true;
      })
      .filter((entry) => {
        // Project filter
        if (selectedProject !== "all") {
          return entry.jiraTaskId === selectedProject;
        }
        return true;
      })
      .filter((entry) => {
        // Date range filter
        const entryDate = new Date(entry.startTime);
        entryDate.setHours(0, 0, 0, 0);

        if (dateFrom && dateTo) {
          return entryDate >= dateFrom && entryDate <= dateTo;
        } else if (dateFrom) {
          return entryDate >= dateFrom;
        } else if (dateTo) {
          return entryDate <= dateTo;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
      );
  }, [entries, searchTerm, selectedProject, dateFrom, dateTo]);

  // Group entries by date
  const groupedEntries = useMemo(() => {
    const groups: { [key: string]: TimeEntry[] } = {};
    filteredEntries.forEach((entry) => {
      const dateKey = formatDate(entry.startTime);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(entry);
    });
    return groups;
  }, [filteredEntries]);

  // Calculate total time for filtered entries
  const totalTime = useMemo(() => {
    return filteredEntries
      .filter((entry) => entry.status === "completed")
      .reduce((total, entry) => total + (entry.duration || 0), 0);
  }, [filteredEntries]);

  // Get unique projects for filter
  const projects = useMemo(() => {
    const uniqueProjects = new Set(
      entries
        .filter((entry) => entry.jiraTaskId)
        .map((entry) => entry.jiraTaskId),
    );
    return Array.from(uniqueProjects)
      .map((taskId) => {
        const task = mockJiraTasks.find((t) => t.id === taskId);
        return task ? { id: taskId!, key: task.key, name: task.summary } : null;
      })
      .filter(Boolean);
  }, [entries]);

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

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedProject("all");
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const exportData = () => {
    // TODO: Implement CSV export
    showSuccessAlert(
      "Export en cours",
      "La fonctionnalité d'export sera bientôt disponible.",
    );
  };

  const hasActiveFilters =
    searchTerm || selectedProject !== "all" || dateFrom || dateTo;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Historique</h1>
            <p className="text-gray-600 mt-1">
              {filteredEntries.length} session
              {filteredEntries.length > 1 ? "s" : ""} trouvée
              {filteredEntries.length > 1 ? "s" : ""} • Total:{" "}
              {formatDuration(totalTime)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4" />
              Filtres
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-1 text-xs">
                  Actifs
                </Badge>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={exportData}
            >
              <Download className="w-4 h-4" />
              Exporter
            </Button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filtres
                </span>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-1" />
                    Effacer
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Search */}
                <div>
                  <Label htmlFor="search">Recherche</Label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Notes, tâches Jira..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Project filter */}
                <div>
                  <Label>Projet/Tâche</Label>
                  <Select
                    value={selectedProject}
                    onValueChange={setSelectedProject}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les projets" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les projets</SelectItem>
                      {projects.map((project) => (
                        <SelectItem key={project!.id} value={project!.id}>
                          {project!.key} - {project!.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date from */}
                <div>
                  <Label>Date de début</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !dateFrom && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFrom ? formatDate(dateFrom) : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={dateFrom}
                        onSelect={setDateFrom}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Date to */}
                <div>
                  <Label>Date de fin</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !dateTo && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateTo ? formatDate(dateTo) : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={dateTo}
                        onSelect={setDateTo}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {Object.keys(groupedEntries).length === 0 ? (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <HistoryIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucune session trouvée
                </h3>
                <p className="text-gray-500">
                  {hasActiveFilters
                    ? "Essayez de modifier vos filtres pour voir plus de résultats."
                    : "Commencez à tracker votre temps pour voir vos sessions ici."}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Active session card if tracking or paused */}
            {(isTracking || isPaused) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${isTracking ? "bg-green-500 animate-pulse" : "bg-orange-500"}`}
                      />
                      {isTracking ? "Active" : "En pause"}
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        isTracking
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-orange-50 text-orange-700 border-orange-200"
                      }
                    >
                      {isTracking ? "En temps réel" : "En pause"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ActiveSessionCard />
                </CardContent>
              </Card>
            )}

            {Object.entries(groupedEntries).map(([date, dateEntries]) => (
              <Card key={date}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{date}</span>
                    <Badge variant="outline">
                      {dateEntries.length} session
                      {dateEntries.length > 1 ? "s" : ""} •{" "}
                      {formatDuration(
                        dateEntries
                          .filter((e) => e.status === "completed")
                          .reduce((total, e) => total + (e.duration || 0), 0),
                      )}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dateEntries.map((entry) => (
                      <SessionCard
                        key={entry.id}
                        entry={entry}
                        onEdit={handleEditEntry}
                        onDelete={handleDeleteEntry}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
