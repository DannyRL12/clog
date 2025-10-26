import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Clock,
  ExternalLink,
  Edit3,
  MoreHorizontal,
  Trash2,
  Copy,
  Tag,
} from "lucide-react";
import { TimeEntry } from "@/types";
import { formatDuration, formatTime, formatDate } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";
import { cn } from "@/lib/utils";

interface SessionCardProps {
  entry: TimeEntry;
  onEdit?: (entry: TimeEntry) => void;
  onDelete?: (entry: TimeEntry) => void;
  onDuplicate?: (entry: TimeEntry) => void;
  className?: string;
}

export function SessionCard({
  entry,
  onEdit,
  onDelete,
  onDuplicate,
  className,
}: SessionCardProps) {
  const isActive = entry.status === "active";
  const hasJiraTask = !!entry.jiraTaskId;
  const { getCategoryById } = useTaskCategories();
  const category = entry.categoryId ? getCategoryById(entry.categoryId) : null;

  return (
    <Card className={cn("transition-all hover:shadow-md", className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-2 h-2 rounded-full",
                isActive ? "bg-success animate-pulse" : "bg-gray-300",
              )}
            />
            <span className="text-sm font-medium text-gray-900">
              {formatTime(entry.startTime)}
              {entry.endTime && (
                <span className="text-gray-500">
                  {" - "}
                  {formatTime(entry.endTime)}
                </span>
              )}
            </span>
            <Badge
              variant={isActive ? "default" : "secondary"}
              className={cn(
                "text-xs",
                isActive && "bg-success text-success-foreground",
              )}
            >
              {isActive ? "En cours" : "Terminé"}
            </Badge>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(entry)}>
                  <Edit3 className="w-4 h-4 mr-2" />
                  Modifier
                </DropdownMenuItem>
              )}
              {onDuplicate && (
                <DropdownMenuItem onClick={() => onDuplicate(entry)}>
                  <Copy className="w-4 h-4 mr-2" />
                  Dupliquer
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(entry)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Duration display */}
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="font-semibold text-lg">
            {formatDuration(entry.duration || 0, true)}
          </span>
        </div>

        {/* Jira task */}
        {hasJiraTask && entry.jiraTaskTitle && (
          <button
            className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg mb-3 w-full hover:bg-primary/10 transition-colors"
            onClick={() => {
              // Generate mock Jira URL
              const jiraKey = entry.jiraTaskTitle?.split(" - ")[0];
              const mockJiraUrl = `https://your-company.atlassian.net/browse/${jiraKey}`;
              window.open(mockJiraUrl, "_blank");
            }}
          >
            <div className="w-2 h-2 bg-primary rounded-full" />
            <span className="text-sm font-medium text-primary flex-1 text-left">
              {entry.jiraTaskTitle}
            </span>
            <ExternalLink className="w-4 h-4 text-primary opacity-60" />
          </button>
        )}

        {/* Category */}
        {category && (
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-gray-400" />
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="text-sm font-medium text-gray-700">
                {category.name}
              </span>
            </div>
          </div>
        )}

        {/* Note */}
        {entry.note && (
          <div className="p-3 bg-gray-50 rounded-lg mb-3">
            <p className="text-sm text-gray-700 leading-relaxed">
              {entry.note}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{formatDate(entry.createdAt)}</span>
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(entry)}
              className="h-6 px-2 text-xs"
            >
              <Edit3 className="w-3 h-3 mr-1" />
              Modifier
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
