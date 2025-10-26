import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Clock, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function TimeInput({
  value,
  onChange,
  placeholder = "Sélectionner une heure",
  disabled = false,
  className,
  id,
}: TimeInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hours, setHours] = useState("08");
  const [minutes, setMinutes] = useState("00");

  // Parse value when it changes
  useEffect(() => {
    if (value) {
      const [h, m] = value.split(":");
      setHours(h || "08");
      setMinutes(m || "00");
    }
  }, [value]);

  const updateTime = (newHours: string, newMinutes: string) => {
    const timeString = `${newHours.padStart(2, "0")}:${newMinutes.padStart(2, "0")}`;
    onChange(timeString);
  };

  const adjustHours = (delta: number) => {
    const newHours = Math.max(0, Math.min(23, parseInt(hours) + delta));
    const newHoursStr = newHours.toString().padStart(2, "0");
    setHours(newHoursStr);
    updateTime(newHoursStr, minutes);
  };

  const adjustMinutes = (delta: number) => {
    const newMinutes = Math.max(0, Math.min(59, parseInt(minutes) + delta));
    const newMinutesStr = newMinutes.toString().padStart(2, "0");
    setMinutes(newMinutesStr);
    updateTime(hours, newMinutesStr);
  };

  const displayValue = value || "";
  const hasValue = Boolean(value);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className={cn(
            "w-full justify-between text-left font-normal h-10",
            !hasValue && "text-muted-foreground",
            className,
          )}
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 opacity-50" />
            <span>{hasValue ? displayValue : placeholder}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-4 z-[1000]"
        align="start"
        onPointerDownOutside={(e) => {
          // Permettre la fermeture en cliquant en dehors
          setIsOpen(false);
        }}
        onInteractOutside={(e) => {
          // Empêcher les autres interactions de fermer le popover
          if (e.target && (e.target as Element).closest(".popover-content")) {
            e.preventDefault();
          }
        }}
      >
        <div
          className="space-y-4 popover-content"
          onClick={(e) => {
            // Empêcher la propagation de tous les clics à l'intérieur du popover
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            // Empêcher la propagation des événements de souris
            e.stopPropagation();
          }}
        >
          <div className="text-sm font-medium text-center">
            Sélectionner une heure
          </div>

          <div className="flex items-center justify-center gap-4">
            {/* Hours */}
            <div className="flex flex-col items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  adjustHours(1);
                }}
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
              <Input
                value={hours}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (val === "" || val.length <= 2) {
                    const numVal = parseInt(val) || 0;
                    if (numVal >= 0 && numVal <= 23) {
                      const newHours =
                        val.length === 1 ? val : val.padStart(2, "0");
                      setHours(newHours);
                      if (val.length === 2) {
                        updateTime(newHours, minutes);
                      }
                    }
                  }
                }}
                className="w-16 text-center text-lg font-mono"
                maxLength={2}
              />
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  adjustHours(-1);
                }}
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
              <span className="text-xs text-muted-foreground">Heures</span>
            </div>

            <div className="text-2xl font-bold">:</div>

            {/* Minutes */}
            <div className="flex flex-col items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  adjustMinutes(15);
                }}
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
              <Input
                value={minutes}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (val === "" || val.length <= 2) {
                    const numVal = parseInt(val) || 0;
                    if (numVal >= 0 && numVal <= 59) {
                      const newMinutes =
                        val.length === 1 ? val : val.padStart(2, "0");
                      setMinutes(newMinutes);
                      if (val.length === 2) {
                        updateTime(hours, newMinutes);
                      }
                    }
                  }
                }}
                className="w-16 text-center text-lg font-mono"
                maxLength={2}
              />
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  adjustMinutes(-15);
                }}
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
              <span className="text-xs text-muted-foreground">Minutes</span>
            </div>
          </div>

          {/* Quick time buttons */}
          <div className="grid grid-cols-3 gap-2">
            {["08:00", "09:00", "12:00", "13:00", "14:00", "17:00"].map(
              (time) => (
                <Button
                  key={time}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange(time);
                    setIsOpen(false);
                  }}
                >
                  {time}
                </Button>
              ),
            )}
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsOpen(false);
              }}
            >
              Confirmer
            </Button>
            <Button
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onChange("");
                setIsOpen(false);
              }}
            >
              Effacer
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
