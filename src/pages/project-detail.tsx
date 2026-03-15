import { useState } from "react";
import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useProject } from "@/hooks/use-projects";
import { useTasks } from "@/hooks/use-tasks";
import { TaskBoard } from "@/components/tasks/task-board";
import { TaskSheet } from "@/components/tasks/task-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Settings } from "lucide-react";
import { ProjectDialog } from "@/components/projects/project-dialog";

export default function ProjectDetail() {
  const { id } = useParams();
  const projectId = parseInt(id!);
  
  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: tasks, isLoading: tasksLoading } = useTasks(projectId);
  
  const [taskSheetOpen, setTaskSheetOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleTaskClick = (taskId: number) => {
    setSelectedTaskId(taskId);
    setTaskSheetOpen(true);
  };

  const handleAddTask = (status: any = "todo") => {
    setSelectedTaskId(null);
    setTaskSheetOpen(true);
    // In a real app, we'd pass the initial status to the sheet, but default is todo
  };

  if (projectLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="w-32 h-6" />
          <Skeleton className="w-96 h-12" />
          <div className="flex gap-6 mt-8">
            {[1,2,3,4].map(i => <Skeleton key={i} className="w-80 h-[500px] rounded-2xl" />)}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout>
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold mb-2">Project not found</h2>
          <Link href="/projects" className="text-primary hover:underline">Return to projects</Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="h-full flex flex-col -m-6 md:-m-8">
        {/* Project Header */}
        <div className="px-6 py-6 md:px-8 bg-background border-b border-border/50 sticky top-0 z-20">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
            <div className="flex items-center gap-3">
              <Link href="/projects" className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: project.color }} />
              <h1 className="text-2xl font-display font-bold text-foreground">{project.name}</h1>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setSettingsOpen(true)} className="bg-background shadow-sm">
                <Settings className="w-4 h-4 mr-2" /> Settings
              </Button>
            </div>
          </div>
          {project.description && (
            <p className="text-muted-foreground text-sm max-w-3xl ml-11">{project.description}</p>
          )}
        </div>

        {/* Board Area */}
        <div className="flex-1 p-6 md:p-8 overflow-hidden bg-dot-pattern">
          {tasksLoading ? (
            <div className="flex gap-6 h-full">
              {[1,2,3,4].map(i => <Skeleton key={i} className="w-80 h-full rounded-2xl opacity-50" />)}
            </div>
          ) : (
            <TaskBoard 
              tasks={tasks || []} 
              onTaskClick={handleTaskClick}
              onAddTask={handleAddTask}
            />
          )}
        </div>
      </div>

      <TaskSheet 
        open={taskSheetOpen} 
        onOpenChange={setTaskSheetOpen} 
        taskId={selectedTaskId}
        defaultProjectId={projectId}
      />
      
      <ProjectDialog 
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        project={project}
      />
    </AppLayout>
  );
}

// Add this to index.css or tailwind config for the subtle dot pattern background
// bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMTUwLCAxNTAsIDE1MCwgMC4yKSIvPjwvc3ZnPg==')]
