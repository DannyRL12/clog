import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Play, Pause, ExternalLink } from "lucide-react";
import { useTimeTracking } from "@/contexts/TimeTrackingContext";
import { formatDuration, formatTime } from "@/lib/timeTracking";
import { cn } from "@/lib/utils";

export function TrackingIndicator() {
  const { currentEntry, isTracking, getCurrentDuration } = useTimeTracking();

  if (!isTracking || !currentEntry) {
    return null;
  }

  const currentDuration = getCurrentDuration();

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-white border border-green-200 shadow-lg rounded-lg p-3 min-w-[280px] max-w-[320px]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-green-700">Active</span>
          <Badge variant="outline" className="ml-auto text-xs">
            {formatTime(currentEntry.startTime)}
          </Badge>
        </div>

        <div className="text-2xl font-bold text-gray-900 mb-2">
          {formatDuration(currentDuration, true)}
        </div>

        {currentEntry.jiraTaskTitle && (
          <button
            className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg mb-2 w-full hover:bg-primary/10 transition-colors"
            onClick={() => {
              const jiraKey = currentEntry.jiraTaskTitle?.split(" - ")[0];
              const mockJiraUrl = `https://your-company.atlassian.net/browse/${jiraKey}`;
              window.open(mockJiraUrl, "_blank");
            }}
          >
            <div className="w-2 h-2 bg-primary rounded-full" />
            <span className="text-xs font-medium text-primary flex-1 text-left truncate">
              {currentEntry.jiraTaskTitle}
            </span>
            <ExternalLink className="w-3 h-3 text-primary opacity-60" />
          </button>
        )}

        {currentEntry.note && (
          <div className="p-2 bg-gray-50 rounded text-xs text-gray-600 truncate">
            {currentEntry.note}
          </div>
        )}
      </div>
    </div>
  );
}
