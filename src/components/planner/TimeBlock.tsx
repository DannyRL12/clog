import React, { useState } from "react";
import { useDrag } from "react-dnd";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MoreHorizontal,
  Clock,
  ExternalLink,
  Edit3,
  Copy,
  Trash2,
  GripVertical,
} from "lucide-react";
import { TimeBlock as TimeBlockType } from "@/types/planner";
import { usePlanner } from "@/contexts/PlannerContext";
import { useTaskCategories } from "@/lib/taskCategories";
import { mockJiraTasks } from "@/lib/timeTracking";
import { cn } from "@/lib/utils";

interface TimeBlockProps {
  block: TimeBlockType;
  style?: React.CSSProperties;
}

export function TimeBlock({ block, style }: TimeBlockProps) {
  const {
    updateTimeBlock,
    deleteTimeBlock,
    duplicateTimeBlock,
    isTimeSlotAvailable,
  } = usePlanner();
  const { getCategories } = useTaskCategories();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: block.title,
    description: block.description || "",
    type: block.type,
    jiraTaskId: block.jiraTaskId || "",
    categoryId: block.categoryId || "",
  });

  const [{ isDragging }, drag] = useDrag(() => ({
    type: "time-block",
    item: () => {
      updateTimeBlock(block.id, { isDragging: true });
      return {
        type: "time-block",
        block,
        originalPosition: {
          dayIndex: 0,
          startTime: block.startTime,
        },
      };
    },
    end: () => {
      updateTimeBlock(block.id, { isDragging: false });
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const duration = block.endTime.getTime() - block.startTime.getTime();
  const hours = Math.floor(duration / (1000 * 60 * 60));
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    updateTimeBlock(block.id, {
      title: editForm.title,
      description: editForm.description,
      type: editForm.type as TimeBlockType["type"],
      jiraTaskId: editForm.jiraTaskId || undefined,
      categoryId: editForm.categoryId || undefined,
      // Update color based on category
      color:
        getCategories().find((c) => c.id === editForm.categoryId)?.color ||
        block.color,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteTimeBlock(block.id);
  };

  const handleDuplicate = () => {
    duplicateTimeBlock(block.id);
  };

  const openJiraTask = () => {
    if (block.jiraTaskKey) {
      window.open(
        `https://your-company.atlassian.net/browse/${block.jiraTaskKey}`,
        "_blank",
      );
    }
  };

  const getTypeIcon = (type: TimeBlockType["type"]) => {
    switch (type) {
      case "jira":
        return "🎯";
      case "meeting":
        return "👥";
      case "break":
        return "☕";
      case "free":
        return "��";
      default:
        return "📅";
    }
  };

  const getTypeColor = (type: TimeBlockType["type"]) => {
    switch (type) {
      case "jira":
        return "border-l-blue-500";
      case "meeting":
        return "border-l-purple-500";
      case "break":
        return "border-l-orange-500";
      case "free":
        return "border-l-green-500";
      default:
        return "border-l-gray-500";
    }
  };

  if (isDragging) {
    return (
      <Card
        className="opacity-50 border-dashed"
        style={{
          ...style,
          backgroundColor: `${block.color}20`,
          borderColor: block.color,
        }}
      >
        <div className="p-2 h-full flex items-center justify-center">
          <span className="text-sm text-gray-500">Déplacement...</span>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card
        ref={drag}
        className={cn(
          "cursor-move hover:shadow-md transition-all border-l-4",
          getTypeColor(block.type),
          "group relative",
        )}
        style={{
          ...style,
          backgroundColor: `${block.color}25`,
          borderLeftColor: block.color,
        }}
      >
        <div className="p-3 h-full flex flex-col">
          {/* Header */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-lg">{getTypeIcon(block.type)}</span>
              <div className="min-w-0 flex-1">
                <h4
                  className="font-medium text-sm truncate"
                  title={block.title}
                >
                  {block.title}
                </h4>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>
                    {formatTime(block.startTime)} - {formatTime(block.endTime)}
                  </span>
                  <span className="ml-1">
                    ({hours > 0 && `${hours}h`}
                    {minutes > 0 && `${minutes}min`})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-4 h-4 text-gray-400" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleEdit}>
                    <Edit3 className="w-4 h-4 mr-2" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDuplicate}>
                    <Copy className="w-4 h-4 mr-2" />
                    Dupliquer
                  </DropdownMenuItem>
                  {block.type === "jira" && block.jiraTaskKey && (
                    <DropdownMenuItem onClick={openJiraTask}>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Ouvrir dans Jira
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Description */}
          {block.description && (
            <p
              className="text-xs text-gray-600 line-clamp-2 flex-1"
              title={block.description}
            >
              {block.description}
            </p>
          )}

          {/* Jira task key */}
          {block.jiraTaskKey && (
            <div className="mt-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                {block.jiraTaskKey}
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Modifier le bloc</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-title">Titre</Label>
              <Input
                id="edit-title"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="edit-type">Type</Label>
              <Select
                value={editForm.type}
                onValueChange={(value) =>
                  setEditForm({
                    ...editForm,
                    type: value as TimeBlockType["type"],
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="jira">🎯 Tâche Jira</SelectItem>
                  <SelectItem value="meeting">👥 Réunion</SelectItem>
                  <SelectItem value="break">☕ Pause</SelectItem>
                  <SelectItem value="free">📝 Événement libre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {editForm.type === "jira" && (
              <div>
                <Label htmlFor="edit-jira">Tâche Jira</Label>
                <Select
                  value={editForm.jiraTaskId}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, jiraTaskId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une tâche" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockJiraTasks.map((task) => (
                      <SelectItem key={task.id} value={task.id}>
                        {task.key} - {task.summary}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <Label htmlFor="edit-category">Catégorie</Label>
              <Select
                value={editForm.categoryId}
                onValueChange={(value) =>
                  setEditForm({ ...editForm, categoryId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {getCategories().map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} className="flex-1">
                Sauvegarder
              </Button>
              <Button
                onClick={() => setIsEditing(false)}
                variant="outline"
                className="flex-1"
              >
                Annuler
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
