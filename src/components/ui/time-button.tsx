import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeButtonProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function TimeButton({
  value,
  onChange,
  placeholder = "Sélectionner une heure",
  disabled = false,
  className,
  id,
}: TimeButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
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

  const handleConfirm = () => {
    const timeString = `${hours}:${minutes}`;
    onChange(timeString);
    setIsOpen(false);
  };

  const handleQuickTime = (time: string) => {
    const [h, m] = time.split(":");
    setHours(h);
    setMinutes(m);
    onChange(time);
    setIsOpen(false);
  };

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

  const displayValue = value || "";
  const hasValue = Boolean(value);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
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
            <Clock className="w-4 h-4 opacity-70" />
            <span>{hasValue ? displayValue : placeholder}</span>
          </div>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Sélectionner l'heure
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Current selection display */}
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">
              {hours}:{minutes}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              Heure sélectionnée
            </div>
          </div>

          {/* Hour and minute selectors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Heures</label>
              <Select value={hours} onValueChange={setHours}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {hourOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}h
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Minutes</label>
              <Select value={minutes} onValueChange={setMinutes}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {minuteOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}min
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Quick time buttons */}
          <div>
            <label className="text-sm font-medium mb-3 block">
              Heures communes
            </label>
            <div className="grid grid-cols-3 gap-2">
              {["08:00", "09:00", "12:00", "13:00", "14:00", "17:00"].map(
                (time) => (
                  <Button
                    key={time}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => handleQuickTime(time)}
                  >
                    {time}
                  </Button>
                ),
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleConfirm}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white"
            >
              Confirmer
            </Button>
            <Button
              onClick={() => setIsOpen(false)}
              variant="outline"
              className="flex-1"
            >
              Annuler
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
