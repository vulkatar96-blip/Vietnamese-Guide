import { type Task } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { Calendar, GripVertical } from "lucide-react";
import { Draggable } from "@hello-pangea/dnd";

interface TaskCardProps {
  task: Task;
  index: number;
  onClick: () => void;
}

const priorityColors = {
  low: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/50",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800/50",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800/50",
  urgent: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800/50",
};

export function TaskCard({ task, index, onClick }: TaskCardProps) {
  return (
    <Draggable draggableId={`task-${task.id}`} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          style={provided.draggableProps.style}
          onClick={onClick}
          className={`
            group bg-card rounded-xl p-4 border shadow-sm cursor-pointer select-none
            transition-all duration-200 hover:shadow-md hover:border-primary/40
            ${snapshot.isDragging ? "shadow-xl ring-2 ring-primary/50 rotate-2 scale-105 z-50" : "border-border/60"}
          `}
        >
          <div className="flex justify-between items-start gap-2 mb-3">
            <Badge variant="outline" className={`capitalize text-[10px] font-semibold px-2 py-0.5 rounded-md ${priorityColors[task.priority]}`}>
              {task.priority}
            </Badge>
            <div {...provided.dragHandleProps} className="text-muted-foreground/50 hover:text-foreground transition-colors cursor-grab active:cursor-grabbing p-1 -m-1">
              <GripVertical className="w-4 h-4" />
            </div>
          </div>
          
          <h4 className="font-semibold text-foreground text-sm leading-snug mb-2 line-clamp-2">
            {task.title}
          </h4>
          
          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/40">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
              {task.dueDate && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-muted/50">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(task.dueDate), 'MMM d')}
                </div>
              )}
            </div>
            {task.assignee && (
              <Avatar className="w-6 h-6 border-2 border-background shadow-sm group-hover:scale-110 transition-transform">
                <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">
                  {task.assignee.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
