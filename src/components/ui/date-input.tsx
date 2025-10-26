import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  max?: string;
}

export function DateInput({
  value,
  onChange,
  placeholder = "Sélectionner une date",
  disabled = false,
  className,
  id,
  max,
}: DateInputProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Convert string date to Date object
  const selectedDate = value ? new Date(value) : undefined;
  const maxDate = max ? new Date(max) : undefined;

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      // Convert Date to YYYY-MM-DD format
      const formattedDate = date.toISOString().split("T")[0];
      onChange(formattedDate);
    } else {
      onChange("");
    }
    setIsOpen(false);
  };

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  const displayValue = value ? formatDisplayDate(value) : "";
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
            <CalendarIcon className="w-4 h-4 opacity-70" />
            <span>{hasValue ? displayValue : placeholder}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 z-[1000]"
        align="start"
        onInteractOutside={(e) => {
          // Ne fermer que si on clique vraiment en dehors
          e.preventDefault();
        }}
      >
        <div
          onClick={(e) => {
            // Empêcher la propagation de tous les clics à l'intérieur du popover
            e.stopPropagation();
          }}
        >
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={(date) => {
              if (maxDate && date > maxDate) return true;
              return false;
            }}
            initialFocus
          />
          <div className="p-3 border-t">
            <div className="flex gap-2">
              <Button
                className="flex-1"
                size="sm"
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
                size="sm"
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
        </div>
      </PopoverContent>
    </Popover>
  );
}
