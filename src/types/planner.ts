export interface TimeBlock {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  type: "jira" | "free" | "meeting" | "break";
  jiraTaskId?: string;
  jiraTaskKey?: string;
  color: string;
  categoryId?: string;
  isResizing?: boolean;
  isDragging?: boolean;
}

export interface DaySchedule {
  date: Date;
  blocks: TimeBlock[];
}

export interface PlannerState {
  schedules: DaySchedule[];
  selectedDate: Date;
  workingHours: {
    start: number; // 6 = 6h
    end: number; // 22 = 22h
  };
  isLoading: boolean;
}

export interface TimeSlot {
  time: Date;
  hour: number;
  minute: number;
  isEmpty: boolean;
}

// Types pour le drag & drop
export interface DragItem {
  type: "time-block";
  block: TimeBlock;
  originalPosition: {
    dayIndex: number;
    startTime: Date;
  };
}

export interface DropResult {
  dayIndex: number;
  newStartTime: Date;
  newEndTime: Date;
}
