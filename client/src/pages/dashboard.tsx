import { AppLayout } from "@/components/layout/app-layout";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, CheckSquare, Clock, AlertCircle, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks } from "@/hooks/use-tasks";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: recentTasks, isLoading: tasksLoading } = useTasks(); // Fetching all for recent list

  const chartData = stats ? [
    { name: 'To Do', value: stats.totalTasks - stats.completedTasks - stats.inProgressTasks, color: 'hsl(var(--muted-foreground))' },
    { name: 'In Progress', value: stats.inProgressTasks, color: 'hsl(var(--primary))' },
    { name: 'Done', value: stats.completedTasks, color: 'hsl(var(--chart-2))' },
  ] : [];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Welcome back</h1>
          <p className="text-muted-foreground mt-1">Here's what's happening across your projects today.</p>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Projects" value={stats.totalProjects} icon={FolderKanban} trend="+2 this week" />
            <StatCard title="Active Tasks" value={stats.inProgressTasks} icon={Clock} trend="Needs attention" highlight="text-primary" />
            <StatCard title="Completed Tasks" value={stats.completedTasks} icon={CheckSquare} trend={`Out of ${stats.totalTasks} total`} highlight="text-emerald-500" />
            <StatCard title="Urgent Priority" value={stats.urgentTasks} icon={AlertCircle} trend="Requires immediate action" highlight="text-destructive" />
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-sm border-border/50 bg-gradient-to-b from-card to-card/50">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" /> Task Velocity
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
               {statsLoading ? <Skeleton className="w-full h-full" /> : (
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                     <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                     <Tooltip 
                       cursor={{ fill: 'hsl(var(--muted))' }}
                       contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }}
                     />
                     <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                       {chartData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Bar>
                   </BarChart>
                 </ResponsiveContainer>
               )}
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border/50">
            <CardHeader>
              <CardTitle className="font-display">Recent Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasksLoading ? (
                  [1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)
                ) : recentTasks?.slice(0, 5).map(task => (
                  <div key={task.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50 group cursor-pointer">
                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      task.status === 'done' ? 'bg-emerald-500' : 
                      task.status === 'in_progress' ? 'bg-primary' : 
                      'bg-muted-foreground'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {format(new Date(task.updatedAt), 'MMM d')} • {task.assignee || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon: Icon, trend, highlight = "text-foreground" }: any) {
  return (
    <Card className="shadow-sm border-border/50 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardContent className="p-6 relative z-10">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className={`text-4xl font-display font-bold tracking-tight ${highlight}`}>{value}</p>
          </div>
          <div className="p-3 bg-muted rounded-2xl text-muted-foreground group-hover:scale-110 group-hover:bg-primary/10 group-hover:text-primary transition-all">
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border/40 text-xs text-muted-foreground font-medium">
          {trend}
        </div>
      </CardContent>
    </Card>
  );
}
