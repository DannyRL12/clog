import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Play, Pause, Square, ExternalLink } from "lucide-react";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { formatDuration, formatTime } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

// Helper function to get lighter/darker colors for category
const getCategoryColors = (categoryColor: string) => {
  // Convert hex to RGB to create lighter/darker versions
  const hex = categoryColor.replace("#", "");
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Create lighter background (add 50 to each component for bubble, max 255)
  const lightR = Math.min(255, r + 50);
  const lightG = Math.min(255, g + 50);
  const lightB = Math.min(255, b + 50);
  const lightBg = `rgb(${lightR}, ${lightG}, ${lightB})`;

  // Create darker border (subtract 20 from each component, min 0)
  const darkR = Math.max(0, r - 20);
  const darkG = Math.max(0, g - 20);
  const darkB = Math.max(0, b - 20);
  const darkBorder = `rgb(${darkR}, ${darkG}, ${darkB})`;

  return {
    background: lightBg,
    border: darkBorder,
    text: categoryColor,
  };
};

export function CompactTrackingIndicator() {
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

  const { getCategoryById } = useTaskCategories();
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  // Don't show if nothing is active or paused
  if (!isTracking && !isPaused) {
    return null;
  }

  const activeEntry = currentEntry || pausedEntry;
  if (!activeEntry) return null;

  const currentDuration = isTracking
    ? getCurrentDuration()
    : pausedEntry?.duration || 0;

  // Get category and colors
  const category = activeEntry?.categoryId
    ? getCategoryById(activeEntry.categoryId)
    : null;

  const categoryColors = category
    ? getCategoryColors(category.color)
    : {
        background: isTracking ? "#f0fdf4" : "#fef3c7", // green-50 or yellow-100
        border: isTracking ? "#16a34a" : "#f59e0b", // green-600 or yellow-500
        text: isTracking ? "#16a34a" : "#f59e0b",
      };

  const handleClick = () => {
    navigate("/");
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <div
        className={cn(
          "transition-all duration-300 ease-in-out transform",
          isHovered ? "scale-100" : "scale-100",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Compact bubble */}
        <div
          className={cn(
            "transition-all duration-500 ease-out transform",
            !isHovered
              ? "opacity-100 scale-100 pointer-events-auto"
              : "opacity-0 scale-95 pointer-events-none",
          )}
        >
          <button
            onClick={handleClick}
            className="flex items-center gap-2 rounded-full px-4 py-2 shadow-lg hover:shadow-xl transition-shadow border-2"
            style={{
              backgroundColor: categoryColors.background,
              borderColor: categoryColors.border,
            }}
          >
            <div
              className="w-3 h-3 rounded-full animate-pulse"
              style={{
                backgroundColor: categoryColors.border,
              }}
            />
            <span
              className="font-bold text-sm min-w-[60px]"
              style={{
                color: categoryColors.text,
              }}
            >
              {formatDuration(currentDuration, true)}
            </span>
          </button>
        </div>

        {/* Expanded card on hover */}
        <div
          className={cn(
            "absolute top-0 right-0 transition-all duration-500 ease-out transform origin-top-right",
            isHovered
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-90 -translate-y-4 pointer-events-none",
          )}
        >
          <div
            className="bg-white shadow-xl rounded-lg p-4 min-w-[300px] max-w-[350px] border-2"
            style={{
              borderColor: categoryColors.border,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full animate-pulse"
                  style={{
                    backgroundColor: categoryColors.border,
                  }}
                />
                <span
                  className="text-sm font-medium"
                  style={{
                    color: categoryColors.text,
                  }}
                >
                  {isTracking ? "Active" : "En pause"}
                </span>
              </div>
              <Badge variant="outline" className="text-xs">
                {formatTime(activeEntry.startTime)}
              </Badge>
            </div>

            <div
              className="text-2xl font-bold mb-3 text-center"
              style={{
                color: categoryColors.text,
              }}
            >
              {formatDuration(currentDuration, true)}
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 mb-3">
              {isTracking && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      pauseCurrentSession();
                    }}
                    className="flex-1 gap-1"
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopCurrentSession();
                    }}
                    className="flex-1 gap-1"
                  >
                    <Square className="w-4 h-4" />
                    Arrêter
                  </Button>
                </>
              )}

              {isPaused && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      resumePausedSession();
                    }}
                    className="flex-1 gap-1 border-green-600 dark:border-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-800/40 text-green-700 dark:text-green-300"
                  >
                    <Play className="w-4 h-4" />
                    Reprendre
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (pausedEntry) {
                        stopCurrentSession();
                      }
                    }}
                    className="flex-1 gap-1"
                  >
                    <Square className="w-4 h-4" />
                    Arrêter
                  </Button>
                </>
              )}
            </div>

            {/* Jira task */}
            {activeEntry.jiraTaskTitle && (
              <button
                className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg mb-2 w-full hover:bg-primary/10 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  const jiraKey = activeEntry.jiraTaskTitle?.split(" - ")[0];
                  const mockJiraUrl = `https://your-company.atlassian.net/browse/${jiraKey}`;
                  window.open(mockJiraUrl, "_blank");
                }}
              >
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span className="text-xs font-medium text-primary flex-1 text-left truncate">
                  {activeEntry.jiraTaskTitle}
                </span>
                <ExternalLink className="w-3 h-3 text-primary opacity-60" />
              </button>
            )}

            {/* Note */}
            {activeEntry.note && (
              <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 line-clamp-2">
                {activeEntry.note}
              </div>
            )}

            <div className="text-xs text-gray-400 text-center mt-2">
              Cliquez pour aller à l'onglet temps de travail
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
