import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useTasks } from "@/hooks/use-tasks";
import { TaskSheet } from "@/components/tasks/task-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Plus, Search, Filter } from "lucide-react";
import { useProjects } from "@/hooks/use-projects";

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const { data: projects } = useProjects();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [taskSheetOpen, setTaskSheetOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const handleTaskClick = (taskId: number) => {
    setSelectedTaskId(taskId);
    setTaskSheetOpen(true);
  };

  const filteredTasks = tasks?.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">All Tasks</h1>
            <p className="text-muted-foreground mt-1">A global view of everything assigned across all projects.</p>
          </div>
          <Button onClick={() => { setSelectedTaskId(null); setTaskSheetOpen(true); }} className="shadow-md">
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search tasks..." 
              className="pl-9 bg-card border-border/50 shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="bg-card shadow-sm"><Filter className="w-4 h-4 mr-2"/> Filter</Button>
        </div>

        <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-4 space-y-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              No tasks found matching your criteria.
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              <div className="grid grid-cols-12 gap-4 p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/30">
                <div className="col-span-5">Task Name</div>
                <div className="col-span-2">Project</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1">Priority</div>
                <div className="col-span-2 text-right">Due Date</div>
              </div>
              
              {filteredTasks.map(task => {
                const project = projects?.find(p => p.id === task.projectId);
                return (
                  <div 
                    key={task.id} 
                    onClick={() => handleTaskClick(task.id)}
                    className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-muted/50 cursor-pointer transition-colors group"
                  >
                    <div className="col-span-5 font-medium text-sm group-hover:text-primary transition-colors">
                      {task.title}
                    </div>
                    <div className="col-span-2 text-sm text-muted-foreground flex items-center gap-2">
                      {project && (
                        <>
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
                          <span className="truncate">{project.name}</span>
                        </>
                      )}
                    </div>
                    <div className="col-span-2">
                      <Badge variant="outline" className="capitalize text-xs font-normal">
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="col-span-1">
                      <span className={`text-xs font-medium px-2 py-1 rounded-md capitalize
                        ${task.priority === 'urgent' ? 'bg-red-100 text-red-700 dark:bg-red-900/30' : 
                          task.priority === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30' :
                          'text-muted-foreground'}
                      `}>
                        {task.priority}
                      </span>
                    </div>
                    <div className="col-span-2 text-right text-sm text-muted-foreground">
                      {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : '-'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <TaskSheet 
        open={taskSheetOpen} 
        onOpenChange={setTaskSheetOpen} 
        taskId={selectedTaskId}
      />
    </AppLayout>
  );
}
