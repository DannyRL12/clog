import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart3,
  PieChart,
  Calendar,
  TrendingUp,
  Clock,
  Target,
  Zap,
  Download,
  Tag,
  HelpCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatDuration, formatDate, mockJiraTasks } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { sectionsDocumentation } from "@/lib/reportsDocumentation";
import { ReportsHelp } from "@/components/ReportsHelp";
import { showSuccessAlert } from "@/lib/alerts";

const COLORS = {
  primary: "#2563eb",
  success: "#059669",
  warning: "#d97706",
  danger: "#dc2626",
  purple: "#7c3aed",
  pink: "#db2777",
  indigo: "#4f46e5",
  emerald: "#10b981",
};

export default function Reports() {
  const { entries } = useTimeTracking();
  const { t } = useLanguage();
  const { getCategoryById } = useTaskCategories();
  const [timeRange, setTimeRange] = useState("week");
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // Filter entries based on time range
  const filteredEntries = useMemo(() => {
    const now = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case "today":
        startDate.setHours(0, 0, 0, 0);
        break;
      case "week":
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "quarter":
        startDate.setMonth(now.getMonth() - 3);
        break;
    }

    return entries.filter(
      (entry) =>
        entry.status === "completed" && new Date(entry.startTime) >= startDate,
    );
  }, [entries, timeRange]);

  // Jira vs Non-Jira data
  const jiraVsNonJiraData = useMemo(() => {
    const jiraTime = filteredEntries
      .filter((entry) => entry.jiraTaskId)
      .reduce((total, entry) => total + (entry.duration || 0), 0);

    const nonJiraTime = filteredEntries
      .filter((entry) => !entry.jiraTaskId)
      .reduce((total, entry) => total + (entry.duration || 0), 0);

    const totalTime = jiraTime + nonJiraTime;

    // Return empty array if no data to prevent chart errors
    if (totalTime === 0) {
      return [];
    }

    return [
      {
        name: "Tâches Jira",
        value: jiraTime,
        percentage: Math.round((jiraTime / totalTime) * 100) || 0,
        color: COLORS.primary,
      },
      {
        name: "Autres tâches",
        value: nonJiraTime,
        percentage: Math.round((nonJiraTime / totalTime) * 100) || 0,
        color: COLORS.warning,
      },
    ].filter((item) => item.value > 0); // Only include items with actual values
  }, [filteredEntries]);

  // Daily activity data
  const dailyActivityData = useMemo(() => {
    const dailyMap = new Map();

    filteredEntries.forEach((entry) => {
      const date = formatDate(entry.startTime);
      const current = dailyMap.get(date) || {
        date,
        total: 0,
        jira: 0,
        other: 0,
      };

      if (entry.jiraTaskId) {
        current.jira += entry.duration || 0;
      } else {
        current.other += entry.duration || 0;
      }
      current.total = current.jira + current.other;

      dailyMap.set(date, current);
    });

    const result = Array.from(dailyMap.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    // Ensure we have at least one data point for charts to render properly
    if (result.length === 0 && filteredEntries.length === 0) {
      return [];
    }

    return result;
  }, [filteredEntries]);

  // Project breakdown data
  const projectBreakdownData = useMemo(() => {
    const projectMap = new Map();

    filteredEntries.forEach((entry) => {
      if (entry.jiraTaskId) {
        const task = mockJiraTasks.find((t) => t.id === entry.jiraTaskId);
        const projectKey = task?.projectKey || "UNKNOWN";
        const current = projectMap.get(projectKey) || {
          name: projectKey,
          value: 0,
          tasks: 0,
        };
        current.value += entry.duration || 0;
        current.tasks += 1;
        projectMap.set(projectKey, current);
      }
    });

    const colors = [COLORS.primary, COLORS.success, COLORS.purple, COLORS.pink];
    return Array.from(projectMap.values())
      .filter((project) => project.value > 0) // Only include projects with actual time
      .map((project, index) => ({
        ...project,
        color: colors[index % colors.length],
      }));
  }, [filteredEntries]);

  // Category breakdown data
  const categoryBreakdownData = useMemo(() => {
    const categoryMap = new Map();

    filteredEntries.forEach((entry) => {
      if (entry.categoryId) {
        const category = getCategoryById(entry.categoryId);
        if (category) {
          const current = categoryMap.get(entry.categoryId) || {
            id: entry.categoryId,
            name: category.name,
            color: category.color,
            value: 0,
            sessions: 0,
          };
          current.value += entry.duration || 0;
          current.sessions += 1;
          categoryMap.set(entry.categoryId, current);
        }
      } else {
        // Catégorie "Sans catégorie" pour les entrées non catégorisées
        const uncategorizedId = "uncategorized";
        const current = categoryMap.get(uncategorizedId) || {
          id: uncategorizedId,
          name: "Sans catégorie",
          color: "#6b7280",
          value: 0,
          sessions: 0,
        };
        current.value += entry.duration || 0;
        current.sessions += 1;
        categoryMap.set(uncategorizedId, current);
      }
    });

    return Array.from(categoryMap.values())
      .filter((category) => category.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [filteredEntries, getCategoryById]);

  // Productivity trends
  const productivityTrends = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    const trends = last7Days.map((date) => {
      const dayEntries = filteredEntries.filter(
        (entry) =>
          new Date(entry.startTime).toDateString() === date.toDateString(),
      );

      const totalTime = dayEntries.reduce(
        (sum, entry) => sum + (entry.duration || 0),
        0,
      );
      const sessions = dayEntries.length;
      const avgSessionLength = sessions > 0 ? totalTime / sessions : 0;

      return {
        date: date.toLocaleDateString("fr-FR", { weekday: "short" }),
        fullDate: formatDate(date),
        totalHours: Math.max(0, totalTime / (1000 * 60 * 60)),
        sessions: Math.max(0, sessions),
        avgSession: Math.max(0, avgSessionLength / (1000 * 60)),
        efficiency: Math.max(
          0,
          Math.min(
            100,
            sessions > 0 ? (totalTime / (8 * 60 * 60 * 1000)) * 100 : 0,
          ),
        ),
      };
    });

    return trends;
  }, [filteredEntries]);

  // Stats calculations
  const stats = useMemo(() => {
    const totalTime = filteredEntries.reduce(
      (sum, entry) => sum + (entry.duration || 0),
      0,
    );
    const totalSessions = filteredEntries.length;
    const avgSessionLength = totalSessions > 0 ? totalTime / totalSessions : 0;
    const jiraPercentage = jiraVsNonJiraData[0]?.percentage || 0;

    return {
      totalTime,
      totalSessions,
      avgSessionLength,
      jiraPercentage,
      topProject: projectBreakdownData[0]?.name || "Aucun",
      weeklyAvg: totalTime / 7,
    };
  }, [filteredEntries, jiraVsNonJiraData, projectBreakdownData]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
          <p className="font-medium dark:text-white">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatDuration(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t("reportsAnalytics")}
            </h1>
            <p className="text-gray-600 mt-1">{t("analyzeProductivityData")}</p>
          </div>
          <div className="flex gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="week">7 derniers jours</SelectItem>
                <SelectItem value="month">30 derniers jours</SelectItem>
                <SelectItem value="quarter">3 derniers mois</SelectItem>
              </SelectContent>
            </Select>
            <ReportsHelp />
            <Button
              variant="outline"
              className="gap-2"
              onClick={() =>
                showSuccessAlert(
                  "Export en cours",
                  "Fonctionnalité d'export bientôt disponible",
                )
              }
            >
              <Download className="w-4 h-4" />
              {t("export")}
            </Button>
          </div>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">
                    {t("totalTime")}
                  </p>
                  <p className="text-2xl font-bold text-blue-900">
                    {formatDuration(stats.totalTime)}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">
                    {t("sessions")}
                  </p>
                  <p className="text-2xl font-bold text-green-900">
                    {stats.totalSessions}
                  </p>
                </div>
                <Target className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">
                    Session moyenne
                  </p>
                  <p className="text-2xl font-bold text-purple-900">
                    {formatDuration(stats.avgSessionLength)}
                  </p>
                </div>
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 text-sm font-medium">
                    {t("jiraTasks")}
                  </p>
                  <p className="text-2xl font-bold text-orange-900">
                    {stats.jiraPercentage}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
            <TabsTrigger value="projects">{t("projects")}</TabsTrigger>
            <TabsTrigger value="productivity">{t("productivity")}</TabsTrigger>
            <TabsTrigger value="trends">{t("trends")}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Jira vs Non-Jira Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-primary" />
                    Répartition Jira vs Autres
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    {jiraVsNonJiraData.length > 0 ? (
                      <div className="space-y-6">
                        {/* Progress bars instead of pie chart to avoid cx errors */}
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900 mb-2">
                            {formatDuration(
                              jiraVsNonJiraData.reduce(
                                (sum, item) => sum + item.value,
                                0,
                              ),
                            )}
                          </div>
                          <div className="text-sm text-gray-500">Total</div>
                        </div>

                        <div className="space-y-4">
                          {jiraVsNonJiraData.map((item, index) => (
                            <div
                              key={index}
                              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                                hoveredItem === item.name
                                  ? "border-gray-400 bg-gray-50 scale-105"
                                  : "border-gray-200"
                              }`}
                              onMouseEnter={() => setHoveredItem(item.name)}
                              onMouseLeave={() => setHoveredItem(null)}
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                  />
                                  <span className="font-medium">
                                    {item.name}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold text-lg">
                                    {formatDuration(item.value)}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {item.percentage}%
                                  </div>
                                </div>
                              </div>

                              <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                  className="h-3 rounded-full transition-all duration-500"
                                  style={{
                                    width: `${item.percentage}%`,
                                    backgroundColor: item.color,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <PieChart className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-500">
                            Aucune donnée disponible
                          </p>
                          <p className="text-sm text-gray-400">
                            Commencez à enregistrer du temps pour voir les
                            graphiques
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    {jiraVsNonJiraData.map((item, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                          hoveredItem === item.name
                            ? "border-gray-400 bg-gray-50"
                            : "border-gray-200"
                        }`}
                        onMouseEnter={() => setHoveredItem(item.name)}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="font-medium text-sm">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-lg font-bold">
                          {formatDuration(item.value)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.percentage}%
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Daily Activity Bar Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    Activité quotidienne
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    {dailyActivityData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dailyActivityData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis
                            dataKey="date"
                            tick={{ fontSize: 12 }}
                            angle={-45}
                            textAnchor="end"
                            height={60}
                            axisLine={true}
                            tickLine={true}
                          />
                          <YAxis
                            tick={{ fontSize: 12 }}
                            tickFormatter={(value) =>
                              `${Math.round(value / (1000 * 60 * 60))}h`
                            }
                            axisLine={true}
                            tickLine={true}
                            orientation="left"
                          />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend />
                          <Bar
                            dataKey="jira"
                            stackId="a"
                            fill={COLORS.primary}
                            name="Tâches Jira"
                            radius={[0, 0, 0, 0]}
                          />
                          <Bar
                            dataKey="other"
                            stackId="a"
                            fill={COLORS.warning}
                            name="Autres tâches"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <BarChart3 className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-500">
                            Aucune activité à afficher
                          </p>
                          <p className="text-sm text-gray-400">
                            Les données apparaîtront une fois que vous aurez
                            enregistré du temps
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Category Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Répartition par catégorie</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    {categoryBreakdownData.length > 0 ? (
                      <div className="space-y-4">
                        {categoryBreakdownData.map((category, index) => {
                          const totalTime = categoryBreakdownData.reduce(
                            (sum, c) => sum + c.value,
                            0,
                          );
                          const percentage = Math.round(
                            (category.value / totalTime) * 100,
                          );

                          return (
                            <div
                              key={category.id}
                              className="p-4 rounded-lg border hover:shadow-md transition-all"
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: category.color }}
                                  />
                                  <div>
                                    <span className="font-medium text-lg">
                                      {category.name}
                                    </span>
                                    <div className="text-sm text-gray-500">
                                      {category.sessions} session
                                      {category.sessions > 1 ? "s" : ""}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold text-xl">
                                    {formatDuration(category.value)}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {percentage}%
                                  </div>
                                </div>
                              </div>

                              <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                  className="h-3 rounded-full transition-all duration-700"
                                  style={{
                                    width: `${percentage}%`,
                                    backgroundColor: category.color,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <Tag className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-500">
                            Aucune catégorie assignée
                          </p>
                          <p className="text-sm text-gray-400">
                            Assignez des catégories à vos sessions pour voir
                            cette analyse
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Project Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Répartition par projet</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    {projectBreakdownData.length > 0 ? (
                      <div className="space-y-4">
                        {projectBreakdownData.map((project, index) => {
                          const totalTime = projectBreakdownData.reduce(
                            (sum, p) => sum + p.value,
                            0,
                          );
                          const percentage = Math.round(
                            (project.value / totalTime) * 100,
                          );

                          return (
                            <div
                              key={index}
                              className="p-4 rounded-lg border hover:shadow-md transition-all"
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: project.color }}
                                  />
                                  <div>
                                    <span className="font-medium text-lg">
                                      {project.name}
                                    </span>
                                    <div className="text-sm text-gray-500">
                                      {project.tasks} tâche
                                      {project.tasks > 1 ? "s" : ""}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold text-xl">
                                    {formatDuration(project.value)}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {percentage}%
                                  </div>
                                </div>
                              </div>

                              <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                  className="h-3 rounded-full transition-all duration-700"
                                  style={{
                                    width: `${percentage}%`,
                                    backgroundColor: project.color,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <BarChart3 className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-500">Aucun projet Jira</p>
                          <p className="text-sm text-gray-400">
                            Liez vos sessions à des tâches Jira pour voir la
                            répartition
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 mt-4">
                    {projectBreakdownData.map((project, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 rounded border"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: project.color }}
                          />
                          <span className="font-medium">{project.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">
                            {formatDuration(project.value)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {project.tasks} tâche{project.tasks > 1 ? "s" : ""}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Project Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance par projet</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {projectBreakdownData.map((project, index) => {
                      const avgTime = project.value / project.tasks;
                      const percentage =
                        (project.value /
                          projectBreakdownData.reduce(
                            (sum, p) => sum + p.value,
                            0,
                          )) *
                        100;

                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{project.name}</span>
                            <Badge variant="outline">
                              {Math.round(percentage)}%
                            </Badge>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full transition-all duration-500"
                              style={{
                                width: `${percentage}%`,
                                backgroundColor: project.color,
                              }}
                            />
                          </div>
                          <div className="flex justify-between text-sm text-gray-500">
                            <span>{formatDuration(project.value)}</span>
                            <span>
                              Moyenne: {formatDuration(avgTime)}/tâche
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="productivity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Tendances de productivité (7 derniers jours)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={productivityTrends}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        axisLine={true}
                        tickLine={true}
                      />
                      <YAxis
                        yAxisId="hours"
                        orientation="left"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${value.toFixed(1)}h`}
                      />
                      <YAxis
                        yAxisId="efficiency"
                        orientation="right"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            const data = productivityTrends.find(
                              (d) => d.date === label,
                            );
                            return (
                              <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                                <p className="font-medium">{data?.fullDate}</p>
                                <p style={{ color: COLORS.primary }}>
                                  Temps: {data?.totalHours.toFixed(1)}h
                                </p>
                                <p style={{ color: COLORS.success }}>
                                  Sessions: {data?.sessions}
                                </p>
                                <p style={{ color: COLORS.warning }}>
                                  Efficacité: {data?.efficiency.toFixed(0)}%
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend />
                      <Line
                        yAxisId="hours"
                        type="monotone"
                        dataKey="totalHours"
                        stroke={COLORS.primary}
                        strokeWidth={3}
                        name="Heures travaillées"
                        dot={{ fill: COLORS.primary, strokeWidth: 2, r: 4 }}
                      />
                      <Line
                        yAxisId="efficiency"
                        type="monotone"
                        dataKey="efficiency"
                        stroke={COLORS.warning}
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        name="Efficacité (%)"
                        dot={{ fill: COLORS.warning, strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Évolution dans le temps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyActivityData}>
                      <defs>
                        <linearGradient
                          id="colorTotal"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={COLORS.primary}
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor={COLORS.primary}
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        axisLine={true}
                        tickLine={true}
                      />
                      <YAxis
                        yAxisId="hours"
                        orientation="left"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${value}h`}
                        axisLine={true}
                        tickLine={true}
                      />
                      <YAxis
                        yAxisId="efficiency"
                        orientation="right"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${value}%`}
                        axisLine={true}
                        tickLine={true}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                                <p className="font-medium">{label}</p>
                                {payload.map((p, i) => (
                                  <p key={i} style={{ color: p.color }}>
                                    {p.name}: {p.value}
                                  </p>
                                ))}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area
                        yAxisId="hours"
                        type="monotone"
                        dataKey="hours"
                        stroke={COLORS.primary}
                        fill="url(#colorHours)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
