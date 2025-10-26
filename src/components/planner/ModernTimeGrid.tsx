import React, { useState, useRef, useCallback } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  ChevronLeft,
  ChevronRight,
  Calendar,
  Plus,
  Clock,
  MoreHorizontal,
  Edit3,
  Trash2,
  Copy,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { mockJiraTasks } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";

interface TimeBlock {
  id: string;
  title: string;
  description?: string;
  startTime: string; // "09:00"
  endTime: string; // "10:30"
  type: "jira" | "meeting" | "break" | "free";
  color: string;
  jiraTaskKey?: string;
  categoryId?: string;
}

interface DayData {
  date: Date;
  blocks: TimeBlock[];
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 to 22
const MINUTES = [0, 15, 30, 45];

const formatTime = (hour: number, minute: number = 0) =>
  `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

const parseTime = (timeStr: string) => {
  const [hour, minute] = timeStr.split(":").map(Number);
  return { hour, minute };
};

const getTimeSlotTop = (timeStr: string) => {
  const { hour, minute } = parseTime(timeStr);
  return ((hour - 6) * 60 + minute) * 1; // 1px per minute
};

const getBlockHeight = (startTime: string, endTime: string) => {
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  const startMinutes = start.hour * 60 + start.minute;
  const endMinutes = end.hour * 60 + end.minute;
  return endMinutes - startMinutes; // minutes = pixels
};

interface TimeBlockComponentProps {
  block: TimeBlock;
  onEdit: (block: TimeBlock) => void;
  onDelete: (blockId: string) => void;
  onDuplicate: (block: TimeBlock) => void;
}

const TimeBlockComponent: React.FC<TimeBlockComponentProps> = ({
  block,
  onEdit,
  onDelete,
  onDuplicate,
}) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "time-block",
    item: { block },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const blockHeight = getBlockHeight(block.startTime, block.endTime);
  const isSmall = blockHeight < 60;

  const getTypeIcon = () => {
    switch (block.type) {
      case "jira":
        return "🎯";
      case "meeting":
        return "👥";
      case "break":
        return "☕";
      case "free":
        return "📝";
      default:
        return "📅";
    }
  };

  if (isDragging) {
    return (
      <div
        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700"
        style={{ height: `${blockHeight}px` }}
      />
    );
  }

  return (
    <Card
      ref={drag}
      className={cn(
        "absolute w-full cursor-move hover:shadow-lg transition-all duration-200 border-l-4 group",
        isSmall ? "p-2" : "p-3",
      )}
      style={{
        backgroundColor: `${block.color}25`,
        borderLeftColor: block.color,
        height: `${blockHeight}px`,
        top: `${getTimeSlotTop(block.startTime)}px`,
        zIndex: 10,
      }}
    >
      <CardContent className="p-0 h-full flex flex-col">
        <div className="flex items-start justify-between mb-1">
          <div className="flex items-center gap-1 min-w-0 flex-1">
            <span className={isSmall ? "text-sm" : "text-base"}>
              {getTypeIcon()}
            </span>
            <h4
              className={cn(
                "font-medium truncate",
                isSmall ? "text-xs" : "text-sm",
              )}
              title={block.title}
            >
              {block.title}
            </h4>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "opacity-0 group-hover:opacity-100 transition-opacity",
                  isSmall ? "h-4 w-4 p-0" : "h-6 w-6 p-0",
                )}
              >
                <MoreHorizontal className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(block)}>
                <Edit3 className="w-4 h-4 mr-2" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(block)}>
                <Copy className="w-4 h-4 mr-2" />
                Dupliquer
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(block.id)}
                className="text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {!isSmall && (
          <>
            <div className="text-xs text-gray-600 mb-1">
              {block.startTime} - {block.endTime}
            </div>

            {block.description && (
              <p className="text-xs text-gray-500 line-clamp-2 flex-1">
                {block.description}
              </p>
            )}

            {block.jiraTaskKey && (
              <div className="mt-1">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-blue-100 text-blue-800">
                  {block.jiraTaskKey}
                </span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

interface TimeSlotProps {
  hour: number;
  minute: number;
  onDoubleClick: (hour: number, minute: number) => void;
  hasBlock: boolean;
  onDropBlock?: (
    blockId: string,
    newStartTime: string,
    newEndTime: string,
  ) => void;
}

const TimeSlot: React.FC<TimeSlotProps> = ({
  hour,
  minute,
  onDoubleClick,
  hasBlock,
  onDropBlock,
}) => {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: "time-block",
    drop: (item: { block: TimeBlock }, monitor) => {
      const newStartTime = formatTime(hour, minute);
      const duration = getBlockHeight(item.block.startTime, item.block.endTime);
      const newEndMinutes = hour * 60 + minute + duration;
      const newEndHour = Math.floor(newEndMinutes / 60);
      const newEndMinute = newEndMinutes % 60;
      const newEndTime = formatTime(newEndHour, newEndMinute);

      // Call the parent's update function
      if (onDropBlock) {
        onDropBlock(item.block.id, newStartTime, newEndTime);
      }

      return { moved: true };
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  return (
    <div
      ref={drop}
      className={cn(
        "absolute w-full border-t transition-colors",
        minute === 0
          ? "border-gray-300 dark:border-gray-600"
          : "border-gray-100 dark:border-gray-700",
        isOver && canDrop && "bg-green-100 dark:bg-green-900/20",
        isOver && !canDrop && "bg-red-100 dark:bg-red-900/20",
        !hasBlock &&
          "hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer",
      )}
      style={{
        top: `${(hour - 6) * 60 + minute}px`,
        height: "15px",
      }}
      onDoubleClick={() => !hasBlock && onDoubleClick(hour, minute)}
      title={
        !hasBlock
          ? `Double-cliquez pour créer un bloc à ${formatTime(hour, minute)}`
          : ""
      }
    />
  );
};

export const ModernTimeGrid: React.FC = () => {
  const { getCategories } = useTaskCategories();
  const [currentWeek, setCurrentWeek] = useState(0);
  const [viewMode, setViewMode] = useState<"day" | "week">("week");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreating, setIsCreating] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [newBlockSlot, setNewBlockSlot] = useState<{
    hour: number;
    minute: number;
    dayIndex?: number;
  } | null>(null);

  // Mock data with some sample blocks
  const [weekData, setWeekData] = useState<DayData[]>(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);

      const blocks: TimeBlock[] = [];

      // Add some sample blocks for Monday
      if (i === 1) {
        blocks.push({
          id: "1",
          title: "Daily Standup",
          description: "Équipe développement",
          startTime: "09:00",
          endTime: "09:30",
          type: "meeting",
          color: "#3b82f6",
        });

        if (mockJiraTasks.length > 0) {
          blocks.push({
            id: "2",
            title: mockJiraTasks[0].summary,
            description: mockJiraTasks[0].description,
            startTime: "10:00",
            endTime: "12:00",
            type: "jira",
            color: "#10b981",
            jiraTaskKey: mockJiraTasks[0].key,
          });
        }
      }

      return { date, blocks };
    });
  });

  const [newBlockForm, setNewBlockForm] = useState({
    title: "",
    description: "",
    type: "free" as TimeBlock["type"],
    startTime: "09:00",
    endTime: "10:00",
    jiraTaskId: "",
    categoryId: "",
  });

  const getCurrentWeekDays = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + currentWeek * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      return date;
    });
  };

  const weekDays = getCurrentWeekDays();

  const navigateWeek = (direction: "prev" | "next") => {
    setCurrentWeek((prev) => prev + (direction === "next" ? 1 : -1));
  };

  const goToToday = () => {
    setCurrentWeek(0);
    setSelectedDate(new Date());
  };

  const handleSlotDoubleClick = (
    hour: number,
    minute: number,
    dayIndex: number,
  ) => {
    setNewBlockSlot({ hour, minute, dayIndex });
    setNewBlockForm({
      ...newBlockForm,
      startTime: formatTime(hour, minute),
      endTime: formatTime(hour + 1, minute),
    });
    setIsCreating(true);
  };

  const handleCreateBlock = () => {
    if (!newBlockForm.title.trim()) return;

    const selectedCategory = getCategories().find(
      (c) => c.id === newBlockForm.categoryId,
    );

    const newBlock: TimeBlock = {
      id: Date.now().toString(),
      title: newBlockForm.title,
      description: newBlockForm.description,
      startTime: newBlockForm.startTime,
      endTime: newBlockForm.endTime,
      type: newBlockForm.type,
      color: selectedCategory?.color || "#3b82f6",
      jiraTaskKey: newBlockForm.jiraTaskId
        ? mockJiraTasks.find((t) => t.id === newBlockForm.jiraTaskId)?.key
        : undefined,
      categoryId: newBlockForm.categoryId || undefined,
    };

    // Determine which day to add the block to
    const targetDayIndex =
      newBlockSlot?.dayIndex !== undefined
        ? newBlockSlot.dayIndex
        : viewMode === "week"
          ? 1
          : 0; // Default to Monday for week view, today for day view

    setWeekData((prev) =>
      prev.map((day, index) => {
        if (index === targetDayIndex) {
          return {
            ...day,
            blocks: [...day.blocks, newBlock].sort(
              (a, b) =>
                parseTime(a.startTime).hour * 60 +
                parseTime(a.startTime).minute -
                parseTime(b.startTime).hour * 60 -
                parseTime(b.startTime).minute,
            ),
          };
        }
        return day;
      }),
    );

    setIsCreating(false);
    setNewBlockForm({
      title: "",
      description: "",
      type: "free",
      startTime: "09:00",
      endTime: "10:00",
      jiraTaskId: "",
      categoryId: "",
    });
  };

  const handleEditBlock = (block: TimeBlock) => {
    setEditingBlock(block);
    setNewBlockForm({
      title: block.title,
      description: block.description || "",
      type: block.type,
      startTime: block.startTime,
      endTime: block.endTime,
      jiraTaskId: block.jiraTaskKey || "",
      categoryId: block.categoryId || "",
    });
  };

  const handleUpdateBlock = () => {
    if (!editingBlock) return;

    const selectedCategory = getCategories().find(
      (c) => c.id === newBlockForm.categoryId,
    );

    const updatedBlock: TimeBlock = {
      ...editingBlock,
      title: newBlockForm.title,
      description: newBlockForm.description,
      startTime: newBlockForm.startTime,
      endTime: newBlockForm.endTime,
      type: newBlockForm.type,
      color: selectedCategory?.color || editingBlock.color,
      jiraTaskKey: newBlockForm.jiraTaskId
        ? mockJiraTasks.find((t) => t.id === newBlockForm.jiraTaskId)?.key
        : undefined,
      categoryId: newBlockForm.categoryId || undefined,
    };

    setWeekData((prev) =>
      prev.map((day) => ({
        ...day,
        blocks: day.blocks.map((b) =>
          b.id === updatedBlock.id ? updatedBlock : b,
        ),
      })),
    );

    setEditingBlock(null);
  };

  const handleDeleteBlock = (blockId: string) => {
    setWeekData((prev) =>
      prev.map((day) => ({
        ...day,
        blocks: day.blocks.filter((b) => b.id !== blockId),
      })),
    );
  };

  const handleDuplicateBlock = (block: TimeBlock) => {
    const endTime = parseTime(block.endTime);
    const newStartTime = formatTime(endTime.hour, endTime.minute);
    const duration = getBlockHeight(block.startTime, block.endTime);
    const newEndMinutes = endTime.hour * 60 + endTime.minute + duration;
    const newEndHour = Math.floor(newEndMinutes / 60);
    const newEndMinute = newEndMinutes % 60;
    const newEndTime = formatTime(newEndHour, newEndMinute);

    const duplicatedBlock: TimeBlock = {
      ...block,
      id: Date.now().toString(),
      title: `${block.title} (copie)`,
      startTime: newStartTime,
      endTime: newEndTime,
    };

    setWeekData((prev) =>
      prev.map((day) =>
        day.blocks.some((b) => b.id === block.id)
          ? {
              ...day,
              blocks: [...day.blocks, duplicatedBlock],
            }
          : day,
      ),
    );
  };

  const handleDropBlock = (
    blockId: string,
    newStartTime: string,
    newEndTime: string,
    targetDayIndex?: number,
  ) => {
    setWeekData((prev) => {
      // First, remove the block from its current position
      const newWeekData = prev.map((day) => ({
        ...day,
        blocks: day.blocks.filter((b) => b.id !== blockId),
      }));

      // Find the block to move
      const blockToMove = prev
        .flatMap((day) => day.blocks)
        .find((b) => b.id === blockId);
      if (!blockToMove) return prev;

      // Update the block with new times
      const updatedBlock = {
        ...blockToMove,
        startTime: newStartTime,
        endTime: newEndTime,
      };

      // Determine target day (if not specified, try to find which day the time belongs to)
      let targetDay =
        targetDayIndex !== undefined
          ? targetDayIndex
          : prev.findIndex((day) => day.blocks.some((b) => b.id === blockId));

      // Add the block to the target day
      if (targetDay >= 0 && targetDay < newWeekData.length) {
        newWeekData[targetDay] = {
          ...newWeekData[targetDay],
          blocks: [...newWeekData[targetDay].blocks, updatedBlock].sort(
            (a, b) =>
              parseTime(a.startTime).hour * 60 +
              parseTime(a.startTime).minute -
              parseTime(b.startTime).hour * 60 -
              parseTime(b.startTime).minute,
          ),
        };
      }

      return newWeekData;
    });
  };

  const getWeekString = () => {
    const firstDay = weekDays[0];
    const lastDay = weekDays[6];

    if (firstDay.getMonth() === lastDay.getMonth()) {
      return `${firstDay.getDate()}-${lastDay.getDate()} ${firstDay.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}`;
    }

    return `${firstDay.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} - ${lastDay.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}`;
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
        {/* Enhanced Header */}
        <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Planificateur
              </h1>

              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <Button
                  variant={viewMode === "day" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("day")}
                  className="rounded-md"
                >
                  Jour
                </Button>
                <Button
                  variant={viewMode === "week" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("week")}
                  className="rounded-md"
                >
                  Semaine
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateWeek("prev")}
                  className="rounded-md"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium min-w-[200px] text-center px-4">
                  {getWeekString()}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateWeek("next")}
                  className="rounded-md"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <Button
                onClick={goToToday}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Calendar className="w-4 h-4" />
                Aujourd'hui
              </Button>

              <Button
                onClick={() => setIsCreating(true)}
                size="sm"
                className="gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Nouveau bloc
              </Button>
            </div>
          </div>
        </div>

        {/* Time Grid */}
        <div className="flex-1 flex overflow-hidden">
          {/* Time labels */}
          <div className="w-20 bg-white dark:bg-gray-800 border-r dark:border-gray-700 flex-shrink-0">
            <div className="h-16 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-500 dark:text-gray-400 font-medium">
              Heure
            </div>
            <div className="relative">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="h-[60px] flex items-start justify-end pr-3 pt-1 text-xs text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-600"
                >
                  {formatTime(hour)}
                </div>
              ))}
            </div>
          </div>

          {/* Days grid */}
          <div className="flex-1 overflow-auto">
            <div className="flex min-w-full">
              {(viewMode === "week" ? weekDays : [selectedDate]).map(
                (date, dayIndex) => {
                  const dayData = weekData[dayIndex] || { date, blocks: [] };
                  const isToday =
                    date.toDateString() === new Date().toDateString();

                  return (
                    <div
                      key={date.toISOString()}
                      className="flex-1 min-w-[200px] bg-white dark:bg-gray-800 border-r dark:border-gray-700"
                    >
                      {/* Day header */}
                      <div
                        className={cn(
                          "h-16 border-b dark:border-gray-700 p-3 flex flex-col justify-center",
                          isToday
                            ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                            : "bg-gray-50 dark:bg-gray-700",
                        )}
                      >
                        <div
                          className={cn(
                            "font-semibold text-sm",
                            isToday
                              ? "text-blue-900 dark:text-blue-100"
                              : "text-gray-900 dark:text-gray-100",
                          )}
                        >
                          {date.toLocaleDateString("fr-FR", {
                            weekday: "short",
                          })}
                        </div>
                        <div
                          className={cn(
                            "text-xl font-bold",
                            isToday
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-gray-700 dark:text-gray-300",
                          )}
                        >
                          {date.getDate()}
                        </div>
                      </div>

                      {/* Time slots and blocks */}
                      <div
                        className="relative"
                        style={{ height: `${17 * 60}px` }}
                      >
                        {/* Time slots */}
                        {HOURS.flatMap((hour) =>
                          MINUTES.map((minute) => {
                            const hasBlock = dayData.blocks.some((block) => {
                              const slotTime = hour * 60 + minute;
                              const blockStart = parseTime(block.startTime);
                              const blockEnd = parseTime(block.endTime);
                              const blockStartMinutes =
                                blockStart.hour * 60 + blockStart.minute;
                              const blockEndMinutes =
                                blockEnd.hour * 60 + blockEnd.minute;
                              return (
                                slotTime >= blockStartMinutes &&
                                slotTime < blockEndMinutes
                              );
                            });

                            return (
                              <TimeSlot
                                key={`${hour}-${minute}-${dayIndex}`}
                                hour={hour}
                                minute={minute}
                                onDoubleClick={(h, m) => {
                                  handleSlotDoubleClick(h, m, dayIndex);
                                }}
                                hasBlock={hasBlock}
                                onDropBlock={(blockId, startTime, endTime) =>
                                  handleDropBlock(
                                    blockId,
                                    startTime,
                                    endTime,
                                    dayIndex,
                                  )
                                }
                              />
                            );
                          }),
                        )}

                        {/* Blocks */}
                        {dayData.blocks.map((block) => (
                          <TimeBlockComponent
                            key={block.id}
                            block={block}
                            onEdit={handleEditBlock}
                            onDelete={handleDeleteBlock}
                            onDuplicate={handleDuplicateBlock}
                          />
                        ))}

                        {/* Current time indicator */}
                        {isToday && (
                          <div
                            className="absolute w-full border-t-2 border-red-500 dark:border-red-400 z-20"
                            style={{
                              top: `${(new Date().getHours() - 6) * 60 + new Date().getMinutes()}px`,
                            }}
                          >
                            <div className="w-3 h-3 bg-red-500 dark:bg-red-400 rounded-full -mt-1.5 -ml-1.5" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </div>
        </div>

        {/* Create/Edit Block Dialog */}
        <Dialog
          open={isCreating || editingBlock !== null}
          onOpenChange={(open) => {
            if (!open) {
              setIsCreating(false);
              setEditingBlock(null);
            }
          }}
        >
          <DialogContent className="max-w-md bg-white dark:bg-gray-800 border dark:border-gray-700 z-[60]">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-gray-100">
                {editingBlock ? "Modifier le bloc" : "Créer un nouveau bloc"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="title">Titre *</Label>
                <Input
                  id="title"
                  value={newBlockForm.title}
                  onChange={(e) =>
                    setNewBlockForm({ ...newBlockForm, title: e.target.value })
                  }
                  placeholder="Nom du bloc..."
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newBlockForm.description}
                  onChange={(e) =>
                    setNewBlockForm({
                      ...newBlockForm,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Description optionnelle..."
                />
              </div>

              <div>
                <Label htmlFor="type">Type</Label>
                <Select
                  value={newBlockForm.type}
                  onValueChange={(value) =>
                    setNewBlockForm({
                      ...newBlockForm,
                      type: value as TimeBlock["type"],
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startTime">Début</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={newBlockForm.startTime}
                    onChange={(e) =>
                      setNewBlockForm({
                        ...newBlockForm,
                        startTime: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="endTime">Fin</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={newBlockForm.endTime}
                    onChange={(e) =>
                      setNewBlockForm({
                        ...newBlockForm,
                        endTime: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {newBlockForm.type === "jira" && (
                <div>
                  <Label htmlFor="jiraTask">Tâche Jira</Label>
                  <Select
                    value={newBlockForm.jiraTaskId}
                    onValueChange={(value) =>
                      setNewBlockForm({ ...newBlockForm, jiraTaskId: value })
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
                <Label htmlFor="category">Catégorie</Label>
                <Select
                  value={newBlockForm.categoryId}
                  onValueChange={(value) =>
                    setNewBlockForm({ ...newBlockForm, categoryId: value })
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
                <Button
                  onClick={editingBlock ? handleUpdateBlock : handleCreateBlock}
                  className="flex-1"
                  disabled={!newBlockForm.title.trim()}
                >
                  {editingBlock ? "Modifier" : "Créer"}
                </Button>
                <Button
                  onClick={() => {
                    setIsCreating(false);
                    setEditingBlock(null);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Annuler
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DndProvider>
  );
};
