import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";

export function DateRangeSelector({ date, onDateChange, onApply, onCancel }) {
  const [localDate, setLocalDate] = useState(date || { from: new Date(), to: new Date() });

  const handleApply = () => {
    onDateChange(localDate);
    onApply?.();
  };

  const handleCancel = () => {
    setLocalDate(date || { from: new Date(), to: new Date() });
    onCancel?.();
  };

  const handlePresetClick = (days) => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - days);
    setLocalDate({ from, to });
  };

  return (
    <Card className="p-4 w-112.5 bg-white border shadow-lg">
      <div className="space-y-4">
        {/* Preset Ranges */}
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePresetClick(0)}
            className="flex-1"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePresetClick(7)}
            className="flex-1"
          >
            7 Days
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePresetClick(30)}
            className="flex-1"
          >
            30 Days
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePresetClick(90)}
            className="flex-1"
          >
            90 Days
          </Button>
        </div>

        <div className="border-t pt-4">
          {/* Date Input Fields */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <Label htmlFor="start-date" className="text-sm font-medium">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={localDate.from ? format(localDate.from, 'yyyy-MM-dd') : ''}
                onChange={(e) => setLocalDate({ ...localDate, from: new Date(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date" className="text-sm font-medium">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={localDate.to ? format(localDate.to, 'yyyy-MM-dd') : ''}
                onChange={(e) => setLocalDate({ ...localDate, to: new Date(e.target.value) })}
                min={localDate.from ? format(localDate.from, 'yyyy-MM-dd') : undefined}
              />
            </div>
          </div>

          {/* Calendar */} 
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 border-t pt-4">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleApply}
            className="flex-1 bg-primary hover:bg-primary/90"
          >
            Apply Filter
          </Button>
        </div>
      </div>
    </Card>
  );
}
