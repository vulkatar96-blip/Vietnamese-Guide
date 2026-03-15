import { useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema, type TaskInput, type TaskWithComments } from "@shared/schema";
import { useCreateTask, useUpdateTask, useTask } from "@/hooks/use-tasks";
import { useCreateComment, useDeleteComment } from "@/hooks/use-comments";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Calendar, Clock, MessageSquare, Trash2, User } from "lucide-react";
import { useProjects } from "@/hooks/use-projects";

interface TaskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskId: number | null;
  defaultProjectId?: number;
}

export function TaskSheet({ open, onOpenChange, taskId, defaultProjectId }: TaskSheetProps) {
  const { data: task, isLoading: isTaskLoading } = useTask(taskId);
  const { data: projects = [] } = useProjects();
  
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const addCommentMutation = useCreateComment();
  const deleteCommentMutation = useDeleteComment();
  
  const { register, handleSubmit, reset, control, formState: { errors, isDirty } } = useForm<TaskInput>({
    resolver: zodResolver(insertTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: defaultProjectId || undefined,
      status: "todo",
      priority: "medium",
      assignee: "",
    }
  });

  useEffect(() => {
    if (taskId && task) {
      reset({
        title: task.title,
        description: task.description || "",
        projectId: task.projectId,
        status: task.status,
        priority: task.priority,
        assignee: task.assignee || "",
        // Dates handled differently in forms usually, skipping for simplicity in minimal MVP
      });
    } else if (!taskId && open) {
      reset({
        title: "",
        description: "",
        projectId: defaultProjectId || (projects.length > 0 ? projects[0].id : undefined),
        status: "todo",
        priority: "medium",
        assignee: "",
      });
    }
  }, [task, taskId, open, reset, defaultProjectId, projects]);

  const onSubmit = (data: TaskInput) => {
    if (taskId) {
      updateMutation.mutate({ id: taskId, ...data }, {
        onSuccess: () => {
          toast({ title: "Task updated" });
          if (!taskId) onOpenChange(false);
        }
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast({ title: "Task created" });
          onOpenChange(false);
        }
      });
    }
  };

  const handleAddComment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!taskId) return;
    const formData = new FormData(e.currentTarget);
    const content = formData.get("content") as string;
    if (!content.trim()) return;
    
    addCommentMutation.mutate({
      taskId,
      content,
      author: "Current User", // Mock auth
    }, {
      onSuccess: () => {
        (e.target as HTMLFormElement).reset();
      }
    });
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md md:max-w-lg lg:max-w-xl overflow-y-auto flex flex-col p-0 border-l border-border bg-card">
        <div className="p-6 pb-4">
          <SheetHeader className="mb-6 text-left">
            <SheetTitle className="text-2xl font-display">{taskId ? "Edit Task" : "New Task"}</SheetTitle>
            <SheetDescription>
              {taskId ? "Update task details and collaborate with your team." : "Create a new actionable item."}
            </SheetDescription>
          </SheetHeader>
          
          <form id="task-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Input 
                placeholder="Task title" 
                className="text-lg font-medium bg-transparent border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary"
                {...register("title")} 
              />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Project</Label>
                <Controller
                  name="projectId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString() || ""}>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects.map(p => (
                          <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Status</Label>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="review">In Review</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Priority</Label>
                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Assignee</Label>
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Assign to..." className="pl-9 bg-background border-border" {...register("assignee")} />
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Description</Label>
              <Textarea 
                placeholder="Add more details about this task..."
                className="min-h-[120px] resize-none bg-background border-border"
                {...register("description")} 
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending || (!isDirty && !!taskId)} className="px-8 shadow-md hover:-translate-y-0.5 transition-transform">
                {isPending ? "Saving..." : (taskId ? "Save Changes" : "Create Task")}
              </Button>
            </div>
          </form>
        </div>

        {taskId && task && (
          <div className="flex-1 bg-muted/30 p-6 border-t border-border flex flex-col">
            <h4 className="font-display font-semibold flex items-center gap-2 mb-4 text-foreground">
              <MessageSquare className="w-4 h-4" /> Activity & Comments
            </h4>
            
            <div className="flex-1 space-y-4 mb-6">
              {task.comments && task.comments.length > 0 ? (
                task.comments.map(comment => (
                  <div key={comment.id} className="flex gap-3 group">
                    <Avatar className="w-8 h-8 ring-1 ring-border shadow-sm">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">{comment.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-background border border-border/50 rounded-xl p-3 shadow-sm relative">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm">{comment.author}</span>
                        <span className="text-xs text-muted-foreground">{format(new Date(comment.createdAt), 'MMM d, h:mm a')}</span>
                      </div>
                      <p className="text-sm text-foreground/80 whitespace-pre-wrap">{comment.content}</p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="absolute -top-2 -right-2 w-6 h-6 opacity-0 group-hover:opacity-100 bg-destructive/10 hover:bg-destructive text-destructive hover:text-white rounded-full transition-all shadow-sm"
                        onClick={() => deleteCommentMutation.mutate(comment.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No comments yet. Start the conversation!
                </div>
              )}
            </div>

            <form onSubmit={handleAddComment} className="mt-auto flex gap-3 relative">
              <Avatar className="w-9 h-9 border border-border shadow-sm">
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div className="flex-1 relative">
                <Textarea 
                  name="content"
                  placeholder="Write a comment..." 
                  className="min-h-[80px] bg-background border-border resize-none pr-12 pb-10"
                  disabled={addCommentMutation.isPending}
                />
                <Button 
                  type="submit" 
                  size="sm" 
                  disabled={addCommentMutation.isPending}
                  className="absolute bottom-2 right-2 rounded-lg"
                >
                  Send
                </Button>
              </div>
            </form>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
