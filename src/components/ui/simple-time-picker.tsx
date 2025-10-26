import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Clock } from "lucide-react";

interface SimpleTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  label?: string;
}

export function SimpleTimePicker({
  value,
  onChange,
  placeholder = "Sélectionner une heure",
  disabled = false,
  className,
  id,
  label,
}: SimpleTimePickerProps) {
  const [hours, setHours] = useState("08");
  const [minutes, setMinutes] = useState("00");

  // Parse value when it changes
  useEffect(() => {
    if (value && value.includes(":")) {
      const [h, m] = value.split(":");
      setHours(h || "08");
      setMinutes(m || "00");
    }
  }, [value]);

  // Update time when hours or minutes change
  useEffect(() => {
    const timeString = `${hours}:${minutes}`;
    if (timeString !== value) {
      onChange(timeString);
    }
  }, [hours, minutes, onChange, value]);

  // Generate hour options (0-23)
  const hourOptions = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, "0");
    return { value: hour, label: hour };
  });

  // Generate minute options (0, 15, 30, 45)
  const minuteOptions = [
    { value: "00", label: "00" },
    { value: "15", label: "15" },
    { value: "30", label: "30" },
    { value: "45", label: "45" },
  ];

  return (
    <div className={className}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <div className="flex gap-2 mt-1">
        <div className="flex-1">
          <Select value={hours} onValueChange={setHours} disabled={disabled}>
            <SelectTrigger className="w-full">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 opacity-50" />
                <SelectValue placeholder="HH" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {hourOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}h
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-xs text-muted-foreground mt-1 text-center">
            Heures
          </div>
        </div>

        <div className="flex items-center justify-center pt-6">
          <span className="text-lg font-bold">:</span>
        </div>

        <div className="flex-1">
          <Select
            value={minutes}
            onValueChange={setMinutes}
            disabled={disabled}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="MM" />
            </SelectTrigger>
            <SelectContent>
              {minuteOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}min
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-xs text-muted-foreground mt-1 text-center">
            Minutes
          </div>
        </div>
      </div>

      {/* Quick time buttons */}
      <div className="grid grid-cols-3 gap-1 mt-3">
        {["08:00", "09:00", "12:00", "13:00", "14:00", "17:00"].map((time) => (
          <button
            key={time}
            type="button"
            onClick={() => {
              const [h, m] = time.split(":");
              setHours(h);
              setMinutes(m);
            }}
            className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded border transition-colors"
            disabled={disabled}
          >
            {time}
          </button>
        ))}
      </div>

      {/* Display current selection */}
      {value && (
        <div className="mt-2 text-center">
          <span className="text-sm font-medium bg-primary/10 text-primary px-2 py-1 rounded">
            Sélectionné: {value}
          </span>
        </div>
      )}
    </div>
  );
}
