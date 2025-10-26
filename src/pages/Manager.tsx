import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Users,
  Filter,
  Download,
  Search,
  Calendar as CalendarIcon,
  ExternalLink,
  Clock,
  BarChart3,
  User,
  Building,
  Tag,
} from "lucide-react";
import { TimeEntry } from "@/types";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import {
  formatDate,
  formatDuration,
  formatTime,
  mockJiraTasks,
} from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { cn } from "@/lib/utils";

// Mock users data - dans un vrai projet, cela viendrait d'une API
const mockUsers = [
  {
    id: "user-1",
    name: "Jean Dupont",
    email: "jean.dupont@company.com",
    role: "Développeur",
  },
  {
    id: "user-2",
    name: "Marie Martin",
    email: "marie.martin@company.com",
    role: "Designer",
  },
  {
    id: "user-3",
    name: "Pierre Bernard",
    email: "pierre.bernard@company.com",
    role: "DevOps",
  },
  {
    id: "user-4",
    name: "Sophie Durand",
    email: "sophie.durand@company.com",
    role: "Product Owner",
  },
];

// Mock additional entries for other users
const generateMockEntriesForUsers = (): TimeEntry[] => {
  const entries: TimeEntry[] = [];
  const now = new Date();

  mockUsers.forEach((user, userIndex) => {
    if (user.id === "user-1") return; // Skip current user, already has real data

    for (let i = 0; i < 10; i++) {
      const startDate = new Date(
        now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000,
      );
      const duration = (Math.random() * 6 + 1) * 60 * 60 * 1000; // 1-7 hours
      const endDate = new Date(startDate.getTime() + duration);

      const jiraTask =
        mockJiraTasks[Math.floor(Math.random() * mockJiraTasks.length)];

      entries.push({
        id: `mock-${user.id}-${i}`,
        userId: user.id,
        startTime: startDate,
        endTime: endDate,
        duration,
        note: `Travail sur ${jiraTask.summary}`,
        jiraTaskId: jiraTask.id,
        jiraTaskTitle: `${jiraTask.key} - ${jiraTask.summary}`,
        categoryId: ["dev", "design", "meeting", "testing"][
          Math.floor(Math.random() * 4)
        ],
        status: "completed",
        createdAt: startDate,
        updatedAt: endDate,
      });
    }
  });

  return entries;
};

export default function Manager() {
  const { entries: realEntries } = useTimeTracking();
  const { getCategoryById } = useTaskCategories();

  // Combine real entries with mock entries for demo
  const allEntries = useMemo(() => {
    return [...realEntries, ...generateMockEntriesForUsers()];
  }, [realEntries]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [viewMode, setViewMode] = useState<"entries" | "summary">("entries");

  // Filter entries
  const filteredEntries = useMemo(() => {
    return allEntries
      .filter((entry) => entry.status !== "deleted")
      .filter((entry) => {
        // User filter
        if (selectedUser !== "all") {
          return entry.userId === selectedUser;
        }
        return true;
      })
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
  }, [allEntries, searchTerm, selectedUser, selectedProject, dateFrom, dateTo]);

  // User summary data
  const userSummary = useMemo(() => {
    const summary: {
      [userId: string]: {
        user: (typeof mockUsers)[0];
        totalTime: number;
        sessionsCount: number;
        jiraTasks: Set<string>;
      };
    } = {};

    filteredEntries.forEach((entry) => {
      if (!summary[entry.userId]) {
        const user = mockUsers.find((u) => u.id === entry.userId);
        if (user) {
          summary[entry.userId] = {
            user,
            totalTime: 0,
            sessionsCount: 0,
            jiraTasks: new Set(),
          };
        }
      }

      if (summary[entry.userId]) {
        summary[entry.userId].totalTime += entry.duration || 0;
        summary[entry.userId].sessionsCount += 1;
        if (entry.jiraTaskId) {
          summary[entry.userId].jiraTasks.add(entry.jiraTaskId);
        }
      }
    });

    return Object.values(summary);
  }, [filteredEntries]);

  // Get unique projects for filter
  const projects = useMemo(() => {
    const uniqueProjects = new Set(
      allEntries
        .filter((entry) => entry.jiraTaskId)
        .map((entry) => entry.jiraTaskId),
    );
    return Array.from(uniqueProjects)
      .map((taskId) => {
        const task = mockJiraTasks.find((t) => t.id === taskId);
        return task ? { id: taskId!, key: task.key, name: task.summary } : null;
      })
      .filter(Boolean);
  }, [allEntries]);

  const exportData = () => {
    // TODO: Implement CSV export for managers
    console.log("Export data for managers");
  };

  const getUserName = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId);
    return user ? user.name : "Utilisateur inconnu";
  };

  const openJiraTask = (jiraTaskTitle: string | undefined) => {
    if (!jiraTaskTitle) return;
    const jiraKey = jiraTaskTitle.split(" - ")[0];
    window.open(
      `https://your-company.atlassian.net/browse/${jiraKey}`,
      "_blank",
    );
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Vue Manager</h1>
            <p className="text-gray-600 mt-1">
              Suivi des temps de travail de l'équipe • {filteredEntries.length}{" "}
              entrée{filteredEntries.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Select
              value={viewMode}
              onValueChange={(value: "entries" | "summary") =>
                setViewMode(value)
              }
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entries">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Détails des sessions
                  </div>
                </SelectItem>
                <SelectItem value="summary">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Résumé par utilisateur
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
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
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div>
                <Label htmlFor="search">Recherche</Label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Notes, tâches..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* User filter */}
              <div>
                <Label>Utilisateur</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les utilisateurs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les utilisateurs</SelectItem>
                    {mockUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {user.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

        {/* Content based on view mode */}
        {viewMode === "summary" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Résumé par utilisateur
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {userSummary.map((summary) => (
                  <Card
                    key={summary.user.id}
                    className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">
                            {summary.user.name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {summary.user.role}
                          </p>
                        </div>
                        <Badge variant="outline" className="bg-white">
                          {summary.sessionsCount} session
                          {summary.sessionsCount > 1 ? "s" : ""}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="text-lg font-semibold text-blue-900">
                            {formatDuration(summary.totalTime)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">
                            {summary.jiraTasks.size} projet
                            {summary.jiraTasks.size > 1 ? "s" : ""} différent
                            {summary.jiraTasks.size > 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Sessions détaillées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Durée</TableHead>
                      <TableHead>Tâche Jira</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Note</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntries.map((entry) => {
                      const category = entry.categoryId
                        ? getCategoryById(entry.categoryId)
                        : null;
                      const user = mockUsers.find((u) => u.id === entry.userId);

                      return (
                        <TableRow key={entry.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-primary rounded-full" />
                              <div>
                                <div className="font-medium">
                                  {user?.name || "Inconnu"}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {user?.role}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {formatDate(entry.startTime)}
                              </div>
                              <div className="text-sm text-gray-500">
                                {formatTime(entry.startTime)} -{" "}
                                {entry.endTime
                                  ? formatTime(entry.endTime)
                                  : "En cours"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {formatDuration(entry.duration || 0)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {entry.jiraTaskTitle ? (
                              <button
                                onClick={() =>
                                  openJiraTask(entry.jiraTaskTitle)
                                }
                                className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors"
                              >
                                <div className="w-2 h-2 bg-primary rounded-full" />
                                <span className="text-sm font-medium text-primary">
                                  {entry.jiraTaskTitle}
                                </span>
                                <ExternalLink className="w-4 h-4 text-primary opacity-60" />
                              </button>
                            ) : (
                              <span className="text-gray-400">Aucune</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {category ? (
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: category.color }}
                                />
                                <span className="text-sm">{category.name}</span>
                              </div>
                            ) : (
                              <span className="text-gray-400">Aucune</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {entry.note ? (
                              <div className="max-w-xs">
                                <span className="text-sm text-gray-700 line-clamp-2">
                                  {entry.note}
                                </span>
                              </div>
                            ) : (
                              <span className="text-gray-400">Aucune note</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {filteredEntries.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucune session trouvée
                  </h3>
                  <p className="text-gray-500">
                    Aucune session ne correspond aux filtres sélectionnés.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
