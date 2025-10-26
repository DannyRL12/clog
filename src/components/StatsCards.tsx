import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, Target, TrendingUp } from "lucide-react";
import { formatDuration } from "@/lib/timeTracking";
import { useLanguage } from "@/contexts/LanguageContext";

interface StatsCardsProps {
  todayTotal: number;
  weekTotal: number;
  monthTotal?: number;
  isTracking: boolean;
}

export function StatsCards({
  todayTotal = 0,
  weekTotal = 0,
  monthTotal = 0,
  isTracking,
}: StatsCardsProps) {
  const { t } = useLanguage();
  const targetDailyHours = 8 * 60 * 60 * 1000; // 8 hours in milliseconds
  const targetWeeklyHours = 40 * 60 * 60 * 1000; // 40 hours in milliseconds

  const dailyProgress = Math.min((todayTotal / targetDailyHours) * 100, 100);
  const weeklyProgress = Math.min((weekTotal / targetWeeklyHours) * 100, 100);

  const stats = [
    {
      title: t("todayTotal"),
      value: formatDuration(todayTotal),
      target: "8h objectif",
      progress: dailyProgress,
      icon: Clock,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: t("weekTotal"),
      value: formatDuration(weekTotal),
      target: "40h objectif",
      progress: weeklyProgress,
      icon: Calendar,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: t("monthTotal"),
      value: formatDuration(monthTotal),
      target: "160h objectif",
      progress: 0,
      icon: TrendingUp,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "Statut",
      value: isTracking ? "En cours" : "Arrêté",
      target: isTracking ? "Temps en cours" : "Prêt à commencer",
      progress: 0,
      icon: Target,
      color: isTracking ? "text-success" : "text-gray-500",
      bgColor: isTracking ? "bg-success/10" : "bg-gray-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {stat.value}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-gray-500 text-sm">{stat.target}</p>
                {stat.progress > 0 && (
                  <Badge variant="outline" className="text-xs">
                    {Math.round(stat.progress)}%
                  </Badge>
                )}
              </div>
              {stat.progress > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      stat.progress >= 100
                        ? "bg-success"
                        : stat.progress >= 75
                          ? "bg-warning"
                          : "bg-primary"
                    }`}
                    style={{ width: `${Math.min(stat.progress, 100)}%` }}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
