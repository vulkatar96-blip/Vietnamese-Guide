import { useState, useEffect } from "react";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { type Task } from "@shared/schema";
import { TaskCard } from "./task-card";
import { useUpdateTaskStatus } from "@/hooks/use-tasks";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TaskBoardProps {
  tasks: Task[];
  onTaskClick: (taskId: number) => void;
  onAddTask: (status: Task["status"]) => void;
}

const COLUMNS: { id: Task["status"], title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "In Review" },
  { id: "done", title: "Done" }
];

export function TaskBoard({ tasks, onTaskClick, onAddTask }: TaskBoardProps) {
  const updateStatusMutation = useUpdateTaskStatus();
  
  // Local state for optimistic drag and drop
  const [boardTasks, setBoardTasks] = useState<Task[]>(tasks);

  useEffect(() => {
    setBoardTasks(tasks);
  }, [tasks]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = parseInt(draggableId.replace("task-", ""));
    const newStatus = destination.droppableId as Task["status"];

    // Optimistic UI update
    const newTasks = Array.from(boardTasks);
    const taskIndex = newTasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
      newTasks[taskIndex] = { ...newTasks[taskIndex], status: newStatus };
      setBoardTasks(newTasks);
    }

    // Server update
    if (source.droppableId !== destination.droppableId) {
      updateStatusMutation.mutate({ id: taskId, status: newStatus });
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-6 h-full overflow-x-auto pb-4 px-1">
        {COLUMNS.map(column => {
          const columnTasks = boardTasks.filter(t => t.status === column.id);
          
          return (
            <div key={column.id} className="flex flex-col flex-shrink-0 w-80 bg-muted/40 rounded-2xl border border-border/60 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-border/50 bg-background/50 backdrop-blur flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-semibold text-sm">{column.title}</h3>
                  <span className="bg-background text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border/50 shadow-sm">
                    {columnTasks.length}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-7 h-7 rounded-lg hover:bg-background shadow-sm hover:shadow"
                  onClick={() => onAddTask(column.id)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 p-3 space-y-3 overflow-y-auto transition-colors ${
                      snapshot.isDraggingOver ? "bg-primary/5 ring-inset ring-2 ring-primary/20" : ""
                    }`}
                  >
                    {columnTasks.map((task, index) => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        index={index} 
                        onClick={() => onTaskClick(task.id)}
                      />
                    ))}
                    {provided.placeholder}
                    
                    {/* Empty state aesthetic */}
                    {columnTasks.length === 0 && !snapshot.isDraggingOver && (
                      <div className="h-24 rounded-xl border-2 border-dashed border-border/50 flex items-center justify-center text-muted-foreground/50 text-sm">
                        Drop tasks here
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
