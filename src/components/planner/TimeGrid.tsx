import React, { useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  Settings,
} from "lucide-react";
import { DayColumn } from "./DayColumn";
import { usePlanner } from "@/contexts/PlannerContext";
import { cn } from "@/lib/utils";

export function TimeGrid() {
  const { getAvailableDays, workingHours, selectedDate, setSelectedDate } =
    usePlanner();
  const [viewMode, setViewMode] = useState<"day" | "week">("week");
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const availableDays = getAvailableDays();

  // Get current week days
  const getCurrentWeekDays = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(
      today.getDate() - today.getDay() + currentWeekOffset * 7,
    );

    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const weekDays = getCurrentWeekDays();

  // Generate time labels
  const getTimeLabels = () => {
    const labels = [];
    for (let hour = workingHours.start; hour <= workingHours.end; hour++) {
      labels.push({
        hour,
        label: `${hour.toString().padStart(2, "0")}:00`,
      });
    }
    return labels;
  };

  const timeLabels = getTimeLabels();

  const navigateWeek = (direction: "prev" | "next") => {
    setCurrentWeekOffset((prev) => prev + (direction === "next" ? 1 : -1));
  };

  const goToToday = () => {
    setCurrentWeekOffset(0);
    setSelectedDate(new Date());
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
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-background">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Planificateur</h1>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "day" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("day")}
              >
                Jour
              </Button>
              <Button
                variant={viewMode === "week" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("week")}
              >
                Semaine
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateWeek("prev")}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-medium min-w-[200px] text-center">
                {getWeekString()}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateWeek("next")}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <Button onClick={goToToday} variant="outline" size="sm">
              <Calendar className="w-4 h-4 mr-2" />
              Aujourd'hui
            </Button>
          </div>
        </div>

        {/* Time grid container */}
        <div className="flex-1 flex overflow-hidden">
          {/* Time labels column */}
          <div className="w-20 border-r bg-background">
            <div className="h-[73px] border-b bg-background"></div>
            <div className="relative">
              {timeLabels.map(({ hour, label }) => (
                <div
                  key={hour}
                  className="h-[60px] flex items-start justify-end pr-3 pt-1 text-xs text-gray-500 border-b border-gray-100"
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Days grid */}
          <div className="flex-1 overflow-x-auto">
            <div
              className={cn(
                "flex h-full",
                viewMode === "week" ? "min-w-full" : "min-w-[600px]",
              )}
            >
              {viewMode === "week" ? (
                weekDays.map((date, index) => (
                  <div
                    key={date.toISOString()}
                    className="flex-1 border-r last:border-r-0 min-w-[200px]"
                  >
                    <DayColumn date={date} dayIndex={index} />
                  </div>
                ))
              ) : (
                <div className="w-full">
                  <DayColumn date={selectedDate} dayIndex={0} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t bg-background text-sm text-gray-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Heures de travail: {workingHours.start}h - {workingHours.end}h
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>Double-cliquez pour créer un bloc</span>
              <span>Glissez-déposez pour déplacer</span>
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}
