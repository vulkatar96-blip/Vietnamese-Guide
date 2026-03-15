import { useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useProjects, useDeleteProject } from "@/hooks/use-projects";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, MoreVertical, Pencil, Trash2, FolderKanban } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function Projects() {
  const { data: projects, isLoading } = useProjects();
  const deleteMutation = useDeleteProject();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const handleEdit = (project: any) => {
    setSelectedProject(project);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedProject(null);
    setDialogOpen(true);
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Projects</h1>
            <p className="text-muted-foreground mt-1">Manage your workspaces and track overall progress.</p>
          </div>
          <Button onClick={handleCreate} className="shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-transform bg-primary">
            <Plus className="w-4 h-4 mr-2" /> New Project
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
          </div>
        ) : projects?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-card rounded-2xl border border-dashed border-border/60">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
              <FolderKanban className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-display font-bold mb-2">No projects yet</h3>
            <p className="text-muted-foreground max-w-sm mb-6">Create your first project to start organizing tasks and collaborating with your team.</p>
            <Button onClick={handleCreate} size="lg"><Plus className="w-4 h-4 mr-2" /> Create Project</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {projects?.map(project => {
              const progress = project.taskCount > 0 ? Math.round((project.completedCount / project.taskCount) * 100) : 0;
              
              return (
                <Card key={project.id} className="group overflow-hidden border-border/50 shadow-sm hover:shadow-lg hover:border-primary/30 transition-all duration-300">
                  <div className="h-2 w-full" style={{ backgroundColor: project.color }} />
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <Link href={`/projects/${project.id}`}>
                        <h3 className="text-lg font-bold font-display leading-tight hover:text-primary transition-colors cursor-pointer line-clamp-1">
                          {project.name}
                        </h3>
                      </Link>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="w-8 h-8 -mr-2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem onClick={() => handleEdit(project)}>
                            <Pencil className="w-4 h-4 mr-2" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive focus:bg-destructive/10"
                            onClick={() => {
                              if(confirm('Are you sure? This will delete all tasks inside.')) {
                                deleteMutation.mutate(project.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete Project
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px] mb-6">
                      {project.description || "No description provided."}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="text-foreground">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2 bg-muted" indicatorColor={project.color} />
                      <div className="flex justify-between text-xs text-muted-foreground pt-1">
                        <span>{project.completedCount} done</span>
                        <span>{project.taskCount} total</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <ProjectDialog 
          open={dialogOpen} 
          onOpenChange={setDialogOpen} 
          project={selectedProject} 
        />
      </div>
    </AppLayout>
  );
}
