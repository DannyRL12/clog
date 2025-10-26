import React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TimeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function TimeSelector({
  value,
  onChange,
  placeholder = "Sélectionner une heure",
  disabled = false,
  className,
  id,
}: TimeSelectorProps) {
  // Simple native time input - the most reliable approach
  return (
    <Input
      id={id}
      type="time"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={cn("", className)}
    />
  );
}
