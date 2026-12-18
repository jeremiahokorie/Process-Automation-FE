import React from "react";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TrackingTimelineEvent } from "@/api/tracking/types";

interface TimelineProps {
  events: TrackingTimelineEvent[];
}

const TrackingTimeline: React.FC<TimelineProps> = ({ events = [] }) => {
  return (
    <div className="space-y-0">
      {events.map((event, index) => (
        <div key={index} className="relative flex gap-6 pb-8 last:pb-0">
          {/* Connector Line */}
          {index !== events.length - 1 && (
            <div
              className={cn(
                "absolute left-4 top-8 w-0.5 h-full",
                event.status === "COMPLETED" ? "bg-green-500" : "bg-slate-200",
              )}
            />
          )}

          {/* Stage Icon */}
          <div className="relative z-10">
            {event.status === "COMPLETED" ? (
              <div className="bg-green-500 p-1 rounded-full text-white shadow-sm">
                <CheckCircle2 size={20} />
              </div>
            ) : event.status === "CURRENT" ? (
              <div className="bg-blue-500 p-1 rounded-full text-white shadow-lg animate-pulse">
                <Loader2 size={20} className="animate-spin" />
              </div>
            ) : (
              <div className="bg-slate-200 p-1 rounded-full text-slate-400">
                <Circle size={20} />
              </div>
            )}
          </div>

          {/* Stage Content */}
          <div className="flex-1">
            <div
              className={cn(
                "font-bold text-sm transition-colors duration-200",
                event.status === "CURRENT"
                  ? "text-blue-600"
                  : event.status === "COMPLETED"
                    ? "text-slate-900"
                    : "text-slate-400",
              )}
            >
              {event.stageName}
            </div>
            {event.completionDate && (
              <div className="text-xs text-slate-500 mb-1">
                {event.completionDate}
              </div>
            )}
            {event.description && (
              <p className="text-sm text-slate-600">{event.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrackingTimeline;
