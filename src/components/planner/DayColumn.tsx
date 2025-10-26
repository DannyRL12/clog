import React, { useState } from "react";
import { useDrop } from "react-dnd";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TimeBlock } from "./TimeBlock";
import { TimeBlock as TimeBlockType, DragItem } from "@/types/planner";
import { usePlanner } from "@/contexts/PlannerContext";
import { useTaskCategories } from "@/lib/taskCategories";
import { mockJiraTasks } from "@/lib/timeTracking";
import { cn } from "@/lib/utils";

interface DayColumnProps {
  date: Date;
  dayIndex: number;
}

interface NewBlockForm {
  title: string;
  description: string;
  type: TimeBlockType["type"];
  startTime: string;
  endTime: string;
  jiraTaskId: string;
  categoryId: string;
}

export function DayColumn({ date, dayIndex }: DayColumnProps) {
  const {
    getBlocksForDay,
    createTimeBlock,
    moveTimeBlock,
    isTimeSlotAvailable,
    workingHours,
  } = usePlanner();
  const { getCategories } = useTaskCategories();

  const [isCreating, setIsCreating] = useState(false);
  const [newBlockForm, setNewBlockForm] = useState<NewBlockForm>({
    title: "",
    description: "",
    type: "free",
    startTime: "09:00",
    endTime: "10:00",
    jiraTaskId: "",
    categoryId: "",
  });
  const [clickedSlot, setClickedSlot] = useState<{
    hour: number;
    minute: number;
  } | null>(null);

  const blocks = getBlocksForDay(date);

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: "time-block",
    drop: (item: DragItem, monitor) => {
      const offset = monitor.getClientOffset();
      if (!offset) return;

      const dayElement = monitor.getDropResult() as HTMLElement;
      if (!dayElement) return;

      // Calculate new time based on drop position
      const rect = dayElement.getBoundingClientRect();
      const relativeY = offset.y - rect.top;
      const hourHeight = 60; // 60px per hour
      const hourOffset = Math.max(0, relativeY / hourHeight);
      const newHour = Math.floor(workingHours.start + hourOffset);
      const newMinute = Math.floor((hourOffset % 1) * 60);

      // Snap to 15-minute intervals
      const snappedMinute = Math.round(newMinute / 15) * 15;

      const duration =
        item.block.endTime.getTime() - item.block.startTime.getTime();
      const newStartTime = new Date(date);
      newStartTime.setHours(newHour, snappedMinute, 0, 0);
      const newEndTime = new Date(newStartTime.getTime() + duration);

      // Check if the new time slot is available
      if (isTimeSlotAvailable(newStartTime, newEndTime, item.block.id)) {
        moveTimeBlock(item.block.id, newStartTime, newEndTime, dayIndex);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  const isToday = date.toDateString() === new Date().toDateString();
  const isPast = date < new Date();

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = workingHours.start; hour <= workingHours.end; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        slots.push({ hour, minute });
      }
    }
    return slots;
  };

  const handleSlotDoubleClick = (hour: number, minute: number) => {
    const startTime = new Date(date);
    startTime.setHours(hour, minute, 0, 0);
    const endTime = new Date(startTime);
    endTime.setHours(hour + 1, minute, 0, 0);

    if (isTimeSlotAvailable(startTime, endTime)) {
      setClickedSlot({ hour, minute });
      setNewBlockForm({
        ...newBlockForm,
        startTime: `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`,
        endTime: `${(hour + 1).toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`,
      });
      setIsCreating(true);
    }
  };

  const handleCreateBlock = () => {
    const [startHour, startMinute] = newBlockForm.startTime
      .split(":")
      .map(Number);
    const [endHour, endMinute] = newBlockForm.endTime.split(":").map(Number);

    const startTime = new Date(date);
    startTime.setHours(startHour, startMinute, 0, 0);
    const endTime = new Date(date);
    endTime.setHours(endHour, endMinute, 0, 0);

    if (endTime <= startTime) {
      alert("L'heure de fin doit être postérieure à l'heure de début");
      return;
    }

    if (!isTimeSlotAvailable(startTime, endTime)) {
      alert("Ce créneau horaire n'est pas disponible");
      return;
    }

    const selectedCategory = getCategories().find(
      (c) => c.id === newBlockForm.categoryId,
    );

    createTimeBlock({
      title: newBlockForm.title,
      description: newBlockForm.description,
      startTime,
      endTime,
      type: newBlockForm.type,
      jiraTaskId: newBlockForm.jiraTaskId || undefined,
      jiraTaskKey: newBlockForm.jiraTaskId
        ? mockJiraTasks.find((t) => t.id === newBlockForm.jiraTaskId)?.key
        : undefined,
      categoryId: newBlockForm.categoryId || undefined,
      color: selectedCategory?.color || "#3b82f6",
    });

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

  const getBlocksAtSlot = (hour: number, minute: number) => {
    const slotTime = new Date(date);
    slotTime.setHours(hour, minute, 0, 0);

    return blocks.filter((block) => {
      return slotTime >= block.startTime && slotTime < block.endTime;
    });
  };

  const calculateBlockHeight = (block: TimeBlockType) => {
    const duration = block.endTime.getTime() - block.startTime.getTime();
    const hours = duration / (1000 * 60 * 60);
    return Math.max(40, hours * 60); // 60px per hour, minimum 40px
  };

  const calculateBlockTop = (block: TimeBlockType) => {
    const startHour = block.startTime.getHours();
    const startMinute = block.startTime.getMinutes();
    const hourOffset = startHour - workingHours.start;
    const minuteOffset = startMinute / 60;
    return (hourOffset + minuteOffset) * 60; // 60px per hour
  };

  return (
    <>
      <div className="flex flex-col h-full">
        {/* Day header */}
        <div
          className={cn(
            "p-4 border-b bg-background sticky top-0 z-10",
            isToday && "bg-primary/5 border-primary/20",
            isPast && "opacity-75",
          )}
        >
          <h3 className={cn("font-semibold", isToday && "text-primary")}>
            {formatDate(date)}
          </h3>
          <p className="text-sm text-muted-foreground">
            {blocks.length} bloc{blocks.length > 1 ? "s" : ""}
          </p>
        </div>

        {/* Time grid */}
        <div
          ref={drop}
          className={cn(
            "flex-1 relative",
            isOver && canDrop && "bg-green-100",
            isOver && !canDrop && "bg-red-100",
          )}
          style={{
            minHeight: `${(workingHours.end - workingHours.start + 1) * 60}px`,
          }}
        >
          {/* Time slots grid */}
          {getTimeSlots().map(({ hour, minute }) => {
            const blocksAtSlot = getBlocksAtSlot(hour, minute);
            const isEmpty = blocksAtSlot.length === 0;

            return (
              <div
                key={`${hour}-${minute}`}
                className={cn(
                  "absolute w-full border-t border-gray-100 hover:bg-gray-50/50 cursor-pointer",
                  minute === 0 && "border-gray-200",
                )}
                style={{
                  top: `${(hour - workingHours.start) * 60 + (minute / 60) * 60}px`,
                  height: "15px",
                }}
                onDoubleClick={() => handleSlotDoubleClick(hour, minute)}
                title={
                  isEmpty
                    ? `Double-cliquez pour créer un bloc à ${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
                    : ""
                }
              />
            );
          })}

          {/* Render blocks */}
          {blocks.map((block) => (
            <div
              key={block.id}
              className="absolute w-full px-1"
              style={{
                top: `${calculateBlockTop(block)}px`,
                height: `${calculateBlockHeight(block)}px`,
                zIndex: 1,
              }}
            >
              <TimeBlock block={block} />
            </div>
          ))}

          {/* Empty state */}
          {blocks.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <p className="text-sm">Aucun bloc planifié</p>
                <p className="text-xs mt-1">Double-cliquez pour créer</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Block Dialog */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Créer un nouveau bloc</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="new-title">Titre *</Label>
              <Input
                id="new-title"
                value={newBlockForm.title}
                onChange={(e) =>
                  setNewBlockForm({ ...newBlockForm, title: e.target.value })
                }
                placeholder="Nom du bloc..."
              />
            </div>

            <div>
              <Label htmlFor="new-description">Description</Label>
              <Textarea
                id="new-description"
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
              <Label htmlFor="new-type">Type</Label>
              <Select
                value={newBlockForm.type}
                onValueChange={(value) =>
                  setNewBlockForm({
                    ...newBlockForm,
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="new-start">Heure de début</Label>
                <Input
                  id="new-start"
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
                <Label htmlFor="new-end">Heure de fin</Label>
                <Input
                  id="new-end"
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
                <Label htmlFor="new-jira">Tâche Jira</Label>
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
              <Label htmlFor="new-category">Catégorie</Label>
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
                onClick={handleCreateBlock}
                className="flex-1"
                disabled={!newBlockForm.title.trim()}
              >
                Créer
              </Button>
              <Button
                onClick={() => setIsCreating(false)}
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
