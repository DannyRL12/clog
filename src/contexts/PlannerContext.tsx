import React, { createContext, useContext, useState, useEffect } from "react";
import { TimeBlock, DaySchedule, PlannerState } from "@/types/planner";
import { mockJiraTasks } from "@/lib/timeTracking";
import { useTaskCategories } from "@/lib/taskCategories";

interface PlannerContextValue extends PlannerState {
  // Actions
  createTimeBlock: (block: Omit<TimeBlock, "id">) => void;
  updateTimeBlock: (blockId: string, updates: Partial<TimeBlock>) => void;
  deleteTimeBlock: (blockId: string) => void;
  moveTimeBlock: (
    blockId: string,
    newStartTime: Date,
    newEndTime: Date,
    dayIndex?: number,
  ) => void;
  duplicateTimeBlock: (blockId: string) => void;

  // Helpers
  getBlocksForDay: (date: Date) => TimeBlock[];
  isTimeSlotAvailable: (
    startTime: Date,
    endTime: Date,
    excludeBlockId?: string,
  ) => boolean;
  setSelectedDate: (date: Date) => void;
  getAvailableDays: () => Date[];
}

const PlannerContext = createContext<PlannerContextValue | undefined>(
  undefined,
);

export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error("usePlanner must be used within a PlannerProvider");
  }
  return context;
};

interface PlannerProviderProps {
  children: React.ReactNode;
}

export const PlannerProvider: React.FC<PlannerProviderProps> = ({
  children,
}) => {
  const { getCategories } = useTaskCategories();

  const [state, setState] = useState<PlannerState>({
    schedules: [],
    selectedDate: new Date(),
    workingHours: { start: 6, end: 22 },
    isLoading: false,
  });

  // Initialize with current week
  useEffect(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start on Sunday

    const initialSchedules: DaySchedule[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      initialSchedules.push({
        date,
        blocks: generateMockBlocks(date),
      });
    }

    setState((prev) => ({ ...prev, schedules: initialSchedules }));
  }, []);

  const generateMockBlocks = (date: Date): TimeBlock[] => {
    const blocks: TimeBlock[] = [];
    const categories = getCategories();

    // Add some mock blocks for demonstration
    if (date.getDay() === 1) {
      // Monday
      blocks.push({
        id: `block-${date.getTime()}-1`,
        title: "Daily Standup",
        description: "Équipe développement",
        startTime: new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          9,
          0,
        ),
        endTime: new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          9,
          30,
        ),
        type: "meeting",
        color: "#3b82f6",
      });

      if (mockJiraTasks.length > 0) {
        const task = mockJiraTasks[0];
        blocks.push({
          id: `block-${date.getTime()}-2`,
          title: task.summary,
          description: `${task.key} - ${task.description}`,
          startTime: new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            10,
            0,
          ),
          endTime: new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            12,
            0,
          ),
          type: "jira",
          jiraTaskId: task.id,
          jiraTaskKey: task.key,
          color: categories[0]?.color || "#10b981",
          categoryId: categories[0]?.id,
        });
      }
    }

    return blocks;
  };

  const createTimeBlock = (block: Omit<TimeBlock, "id">) => {
    const newBlock: TimeBlock = {
      ...block,
      id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    setState((prev) => {
      const schedules = [...prev.schedules];
      const dayIndex = schedules.findIndex(
        (s) => s.date.toDateString() === block.startTime.toDateString(),
      );

      if (dayIndex >= 0) {
        schedules[dayIndex] = {
          ...schedules[dayIndex],
          blocks: [...schedules[dayIndex].blocks, newBlock].sort(
            (a, b) => a.startTime.getTime() - b.startTime.getTime(),
          ),
        };
      }

      return { ...prev, schedules };
    });
  };

  const updateTimeBlock = (blockId: string, updates: Partial<TimeBlock>) => {
    setState((prev) => {
      const schedules = prev.schedules.map((schedule) => ({
        ...schedule,
        blocks: schedule.blocks.map((block) =>
          block.id === blockId ? { ...block, ...updates } : block,
        ),
      }));
      return { ...prev, schedules };
    });
  };

  const deleteTimeBlock = (blockId: string) => {
    setState((prev) => {
      const schedules = prev.schedules.map((schedule) => ({
        ...schedule,
        blocks: schedule.blocks.filter((block) => block.id !== blockId),
      }));
      return { ...prev, schedules };
    });
  };

  const moveTimeBlock = (
    blockId: string,
    newStartTime: Date,
    newEndTime: Date,
    targetDayIndex?: number,
  ) => {
    setState((prev) => {
      let sourceSchedule: DaySchedule | null = null;
      let sourceIndex = -1;
      let blockToMove: TimeBlock | null = null;

      // Find the block and remove it from source
      const schedules = prev.schedules.map((schedule, index) => {
        const blockIndex = schedule.blocks.findIndex((b) => b.id === blockId);
        if (blockIndex >= 0) {
          sourceSchedule = schedule;
          sourceIndex = index;
          blockToMove = schedule.blocks[blockIndex];
          return {
            ...schedule,
            blocks: schedule.blocks.filter((b) => b.id !== blockId),
          };
        }
        return schedule;
      });

      if (!blockToMove) return prev;

      // Update the block with new times
      const updatedBlock: TimeBlock = {
        ...blockToMove,
        startTime: newStartTime,
        endTime: newEndTime,
        isDragging: false,
      };

      // Determine target day index
      const targetIndex =
        targetDayIndex !== undefined
          ? targetDayIndex
          : schedules.findIndex(
              (s) => s.date.toDateString() === newStartTime.toDateString(),
            );

      if (targetIndex >= 0) {
        schedules[targetIndex] = {
          ...schedules[targetIndex],
          blocks: [...schedules[targetIndex].blocks, updatedBlock].sort(
            (a, b) => a.startTime.getTime() - b.startTime.getTime(),
          ),
        };
      }

      return { ...prev, schedules };
    });
  };

  const duplicateTimeBlock = (blockId: string) => {
    const schedule = state.schedules.find((s) =>
      s.blocks.some((b) => b.id === blockId),
    );
    const block = schedule?.blocks.find((b) => b.id === blockId);

    if (block) {
      const duration = block.endTime.getTime() - block.startTime.getTime();
      const newStartTime = new Date(block.endTime);
      const newEndTime = new Date(newStartTime.getTime() + duration);

      createTimeBlock({
        ...block,
        title: `${block.title} (copie)`,
        startTime: newStartTime,
        endTime: newEndTime,
      });
    }
  };

  const getBlocksForDay = (date: Date): TimeBlock[] => {
    const schedule = state.schedules.find(
      (s) => s.date.toDateString() === date.toDateString(),
    );
    return schedule?.blocks || [];
  };

  const isTimeSlotAvailable = (
    startTime: Date,
    endTime: Date,
    excludeBlockId?: string,
  ): boolean => {
    const dayBlocks = getBlocksForDay(startTime);

    return !dayBlocks.some((block) => {
      if (excludeBlockId && block.id === excludeBlockId) return false;

      const blockStart = block.startTime.getTime();
      const blockEnd = block.endTime.getTime();
      const slotStart = startTime.getTime();
      const slotEnd = endTime.getTime();

      // Check for overlap
      return slotStart < blockEnd && slotEnd > blockStart;
    });
  };

  const setSelectedDate = (date: Date) => {
    setState((prev) => ({ ...prev, selectedDate: date }));
  };

  const getAvailableDays = (): Date[] => {
    return state.schedules.map((s) => s.date);
  };

  const value: PlannerContextValue = {
    ...state,
    createTimeBlock,
    updateTimeBlock,
    deleteTimeBlock,
    moveTimeBlock,
    duplicateTimeBlock,
    getBlocksForDay,
    isTimeSlotAvailable,
    setSelectedDate,
    getAvailableDays,
  };

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
};
