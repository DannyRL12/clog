import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Play, Pause, Square, ExternalLink, Tag } from "lucide-react";
import { formatDuration, formatTime } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { useLanguage } from "@/contexts/LanguageContext";
import { TimeEntry } from "@/types";
import { cn } from "@/lib/utils";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";

interface ActiveSessionCardProps {
  className?: string;
}

// Helper function to get lighter/darker colors for category
const getCategoryColors = (categoryColor: string) => {
  // Convert hex to RGB to create lighter/darker versions
  const hex = categoryColor.replace("#", "");
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Create lighter background (add 40 to each component, max 255)
  const lightR = Math.min(255, r + 40);
  const lightG = Math.min(255, g + 40);
  const lightB = Math.min(255, b + 40);
  const lightBg = `rgb(${lightR}, ${lightG}, ${lightB})`;

  // Create darker border (subtract 30 from each component, min 0)
  const darkR = Math.max(0, r - 30);
  const darkG = Math.max(0, g - 30);
  const darkB = Math.max(0, b - 30);
  const darkBorder = `rgb(${darkR}, ${darkG}, ${darkB})`;

  return {
    background: lightBg,
    border: darkBorder,
    text: categoryColor,
  };
};

export function ActiveSessionCard({ className }: ActiveSessionCardProps) {
  const { t } = useLanguage();
  const { getCategoryById } = useTaskCategories();
  const {
    currentEntry,
    pausedEntry,
    isTracking,
    isPaused,
    getCurrentDuration,
    pauseCurrentSession,
    resumePausedSession,
    stopCurrentSession,
  } = useTimeTracking();

  const activeEntry = currentEntry || pausedEntry;
  const category = activeEntry?.categoryId
    ? getCategoryById(activeEntry.categoryId)
    : null;

  if (!isTracking && !isPaused) {
    return null;
  }

  if (!activeEntry) return null;

  const currentDuration = isTracking
    ? getCurrentDuration()
    : pausedEntry?.duration || 0;

  // Get category colors or use defaults
  const categoryColors = category
    ? getCategoryColors(category.color)
    : {
        background: isTracking ? "#f0fdf4" : "#fef3c7", // green-50 or yellow-100
        border: isTracking ? "#16a34a" : "#f59e0b", // green-600 or yellow-500
        text: isTracking ? "#16a34a" : "#f59e0b",
      };

  return (
    <Card
      className="transition-all duration-200 border-l-4 hover:shadow-md"
      style={{
        backgroundColor: (() => {
          // Check if dark mode - same logic as TimeTracker
          const isDark = document.documentElement.classList.contains("dark");
          if (activeEntry.categoryId) {
            const category = getCategoryById(activeEntry.categoryId);
            if (category) {
              const hex = category.color.replace("#", "");
              const r = parseInt(hex.substr(0, 2), 16);
              const g = parseInt(hex.substr(2, 2), 16);
              const b = parseInt(hex.substr(4, 2), 16);
              return isDark
                ? `rgba(${Math.max(0, r - 50)}, ${Math.max(0, g - 20)}, ${Math.max(0, b - 50)}, 0.3)`
                : `rgba(${r}, ${g}, ${b}, 0.1)`;
            }
          }
          // Fallback colors based on tracking state
          if (isDark) {
            return isTracking
              ? "rgba(34, 197, 94, 0.15)"
              : "rgba(251, 146, 60, 0.15)";
          } else {
            return isTracking ? "rgb(240, 253, 244)" : "rgb(255, 237, 213)";
          }
        })(),
        borderLeftColor: categoryColors.border,
      }}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{
                backgroundColor: categoryColors.border,
                ...(isTracking && {
                  animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                }),
              }}
            />
            <span
              className="text-sm font-medium"
              style={{ color: categoryColors.text }}
            >
              Démarrée à {formatTime(activeEntry.startTime)}
            </span>
            <Badge
              className="text-white text-xs"
              style={{ backgroundColor: categoryColors.border }}
            >
              {isTracking ? "Active" : "En pause"}
            </Badge>
          </div>

          <div className="flex gap-1">
            {isTracking && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={pauseCurrentSession}
                  className="h-8 px-3 border-orange-500 dark:border-orange-400 bg-orange-50 dark:bg-orange-900/30 hover:bg-orange-100 dark:hover:bg-orange-800/40 text-orange-700 dark:text-orange-300"
                >
                  <Pause className="w-4 h-4 mr-1" />
                  <span className="text-xs">Pause</span>
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={stopCurrentSession}
                  className="h-8 px-3 bg-red-500 hover:bg-red-600"
                >
                  <Square className="w-4 h-4 mr-1" />
                  <span className="text-xs">Stop</span>
                </Button>
              </>
            )}

            {isPaused && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={resumePausedSession}
                  className="h-8 px-3 border-green-600 dark:border-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-800/40 text-green-700 dark:text-green-300"
                >
                  <Play className="w-4 h-4 mr-1" />
                  <span className="text-xs">Reprendre</span>
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={stopCurrentSession}
                  className="h-8 px-3 bg-red-500 hover:bg-red-600"
                >
                  <Square className="w-4 h-4 mr-1" />
                  <span className="text-xs">Stop</span>
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Duration display with category colors - ALWAYS show seconds */}
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4" style={{ color: categoryColors.text }} />
          <span
            className="font-semibold text-lg"
            style={{ color: categoryColors.text }}
          >
            {formatDuration(currentDuration, true)}
          </span>
          <span
            className="text-xs"
            style={{
              color: categoryColors.text,
              ...(isTracking && {
                animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
              }),
            }}
          >
            • {isTracking ? "En cours" : "En pause"}
          </span>
        </div>

        {/* Category display */}
        {category && (
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-gray-500" />
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                {category.name}
              </span>
            </div>
          </div>
        )}

        {/* Jira task */}
        {activeEntry.jiraTaskId && activeEntry.jiraTaskTitle && (
          <button
            className="flex items-center gap-2 p-2 bg-white/80 dark:bg-gray-800/80 rounded-lg mb-3 w-full hover:bg-white dark:hover:bg-gray-800 transition-colors border"
            style={{ borderColor: categoryColors.border + "40" }}
            onClick={() => {
              const jiraKey = activeEntry.jiraTaskTitle?.split(" - ")[0];
              const mockJiraUrl = `https://your-company.atlassian.net/browse/${jiraKey}`;
              window.open(mockJiraUrl, "_blank");
            }}
          >
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: categoryColors.border }}
            />
            <span className="text-sm font-medium flex-1 text-left text-gray-900 dark:text-gray-100">
              {activeEntry.jiraTaskTitle}
            </span>
            <ExternalLink className="w-4 h-4 text-gray-400" />
          </button>
        )}

        {/* Note */}
        {activeEntry.note && (
          <div
            className="p-3 rounded-lg mb-3 border bg-white/80 dark:bg-gray-800/80"
            style={{ borderColor: categoryColors.border + "40" }}
          >
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {activeEntry.note}
            </p>
          </div>
        )}

        {/* Footer */}
        <div
          className="flex items-center justify-between text-xs"
          style={{ color: categoryColors.text }}
        >
          <span>Démarré le {formatTime(activeEntry.createdAt)}</span>
          <div className="flex items-center gap-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: categoryColors.border,
                ...(isTracking && {
                  animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                }),
              }}
            />
            <span>{isTracking ? "En temps réel" : "En pause"}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
