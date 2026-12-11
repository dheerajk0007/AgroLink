import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Calendar, MapPin, Users, IndianRupee, Clock, Edit, Trash2, Eye, Send, X, CheckCircle2, AlertTriangle } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatINR } from "@/lib/format";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { groupTaskService, GroupTask, GroupTaskCategory, GroupTaskStatus, PaymentType } from "@/lib/groupTaskService";

const CATEGORIES: { value: GroupTaskCategory; label: string; icon: React.ReactNode }[] = [
  { value: "harvesting", label: "Harvesting", icon: <Calendar className="h-4 w-4" /> },
  { value: "planting", label: "Planting", icon: <Calendar className="h-4 w-4" /> },
  { value: "weeding", label: "Weeding", icon: <Calendar className="h-4 w-4" /> },
  { value: "irrigation", label: "Irrigation", icon: <Calendar className="h-4 w-4" /> },
  { value: "fertilizing", label: "Fertilizing", icon: <Calendar className="h-4 w-4" /> },
  { value: "spraying", label: "Spraying", icon: <Calendar className="h-4 w-4" /> },
  { value: "land_preparation", label: "Land Preparation", icon: <Calendar className="h-4 w-4" /> },
  { value: "other", label: "Other", icon: <Calendar className="h-4 w-4" /> },
];

const PAYMENT_TYPES: { value: PaymentType; label: string }[] = [
  { value: "per_day", label: "Per Day" },
  { value: "per_acre", label: "Per Acre" },
  { value: "per_task", label: "Per Task" },
  { value: "hourly", label: "Hourly" },
];

const STATUS_COLORS: Record<GroupTaskStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  open: "bg-blue-100 text-blue-700",
  in_progress: "bg-yellow-100 text-yellow-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  closed: "bg-gray-100 text-gray-700",
};

const PARTICIPANT_STATUS_COLORS: Record<string, string> = {
  applied: "bg-blue-100 text-blue-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  joined: "bg-purple-100 text-purple-700",
  completed: "bg-emerald-100 text-emerald-700",
  left: "bg-gray-100 text-gray-700",
};

const GroupTasksPage = () => {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<GroupTaskStatus | "all">("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<GroupTask | null>(null);
  const [viewingTask, setViewingTask] = useState<GroupTask | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "harvesting" as GroupTaskCategory,
    location: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    startTime: "08:00",
    endTime: "17:00",
    workersNeeded: 1,
    paymentType: "per_day" as PaymentType,
    paymentAmount: "",
    requiredSkills: "",
    experienceRequired: 0,
    isPublic: true,
    allowAutoApprove: false,
  });

  // Fetch tasks
  const { data: tasksData, isLoading, error, refetch } = useQuery({
    queryKey: ["group-tasks", "farmer", activeTab],
    queryFn: () => groupTaskService.getMyTasks({ status: activeTab === "all" ? undefined : activeTab }),
    staleTime: 30000,
  });

  const tasks = tasksData?.tasks || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof groupTaskService.create>[0]) => groupTaskService.create(payload),
    onSuccess: () => {
      toast.success("Group task created successfully");
      setCreateOpen(false);
      resetForm();
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to create task");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: Partial<GroupTask> }) =>
      groupTaskService.update(taskId, payload),
    onSuccess: () => {
      toast.success("Task updated successfully");
      setEditingTask(null);
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to update task");
    },
  });

  const publishMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.publish(taskId),
    onSuccess: () => {
      toast.success("Task published successfully");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to publish task");
    },
  });

  const closeMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.close(taskId),
    onSuccess: () => {
      toast.success("Task closed");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to close task");
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.cancel(taskId),
    onSuccess: () => {
      toast.success("Task cancelled");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to cancel task");
    },
  });

  const approveWorkerMutation = useMutation({
    mutationFn: ({ taskId, workerId }: { taskId: string; workerId: string }) =>
      groupTaskService.approveWorker(taskId, workerId),
    onSuccess: () => {
      toast.success("Worker approved");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to approve worker");
    },
  });

  const rejectWorkerMutation = useMutation({
    mutationFn: ({ taskId, workerId, reason }: { taskId: string; workerId: string; reason?: string }) =>
      groupTaskService.rejectWorker(taskId, workerId, reason),
    onSuccess: () => {
      toast.success("Worker rejected");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to reject worker");
    },
  });

  const startTaskMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.startTask(taskId),
    onSuccess: () => {
      toast.success("Task started");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to start task");
    },
  });

  const completeTaskMutation = useMutation({
    mutationFn: ({ taskId, notes }: { taskId: string; notes?: string }) =>
      groupTaskService.completeTask(taskId, notes),
    onSuccess: () => {
      toast.success("Task completed");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to complete task");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      paymentAmount: Number(formData.paymentAmount),
      workersNeeded: Number(formData.workersNeeded),
      experienceRequired: Number(formData.experienceRequired),
      requiredSkills: formData.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean),
    };
    if (editingTask) {
      updateMutation.mutate({ taskId: editingTask._id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "harvesting",
      location: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      startTime: "08:00",
      endTime: "17:00",
      workersNeeded: 1,
      paymentType: "per_day",
      paymentAmount: "",
      requiredSkills: "",
      experienceRequired: 0,
      isPublic: true,
      allowAutoApprove: false,
    });
  };

  const handleEdit = (task: GroupTask) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      category: task.category,
      location: task.location,
      startDate: task.startDate.split("T")[0],
      endDate: task.endDate.split("T")[0],
      startTime: task.startTime,
      endTime: task.endTime,
      workersNeeded: task.workersNeeded,
      paymentType: task.paymentType,
      paymentAmount: String(task.paymentAmount),
      requiredSkills: task.requiredSkills.join(", "),
      experienceRequired: task.experienceRequired,
      isPublic: task.isPublic,
      allowAutoApprove: task.allowAutoApprove,
    });
    setCreateOpen(true);
  };

  const confirmAction = (action: () => void, message: string) => {
    if (confirm(message)) action();
  };

  const statusTabs = [
    { value: "all", label: "All" },
    { value: "draft", label: "Draft" },
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "closed", label: "Closed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <DashboardLayout role="farmer">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-foreground">Group Tasks</h1>
            <p className="text-sm text-muted-foreground">Create and manage group work tasks for workers</p>
          </div>
          <Button onClick={() => { resetForm(); setEditingTask(null); setCreateOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="h-4 w-4 mr-2" /> Create Group Task
          </Button>
        </div>

        {/* Status Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as GroupTaskStatus | "all")} className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 h-auto gap-1">
            {statusTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="mt-4">
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4 space-y-3">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-4 bg-muted rounded w-1/2" />
                      <div className="h-4 bg-muted rounded w-1/4" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-8 text-destructive">Failed to load tasks</div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No group tasks yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Create your first group task to hire workers for farm activities</p>
                <Button onClick={() => { resetForm(); setEditingTask(null); setCreateOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" /> Create Group Task
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tasks.map((task) => (
                  <Card key={task._id} className="relative">
                    <div className="absolute top-3 right-3">
                      <Badge className={STATUS_COLORS[task.status] || "bg-muted"}>{task.status.replace("_", " ")}</Badge>
                    </div>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground line-clamp-1">{task.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(task.startDate)} - {formatDate(task.endDate)}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {task.location || "Not specified"}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {task.workersJoined}/{task.workersNeeded}</span>
                        <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatINR(task.paymentAmount)}/{task.paymentType.replace("_", " ")}</span>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <Badge className={PARTICIPANT_STATUS_COLORS.applied} variant="secondary">{task.participants.filter(p => p.status === "applied").length} Applied</Badge>
                        <div className="flex items-center gap-1">
                          {task.status === "draft" && (
                            <>
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(task)}><Eye className="h-3 w-3 mr-1" /> Edit</Button>
                              <Button variant="ghost" size="sm" onClick={() => publishMutation.mutate(task._id)} disabled={publishMutation.isPending}><Send className="h-3 w-3 mr-1" /> Publish</Button>
                              <Button variant="ghost" size="sm" onClick={() => confirmAction(() => cancelMutation.mutate(task._id), "Cancel this task?")}><Trash2 className="h-3 w-3 mr-1" /> Cancel</Button>
                            </>
                          )}
                          {task.status === "open" && (
                            <>
                              <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}><Eye className="h-3 w-3 mr-1" /> View</Button>
                              <Button variant="ghost" size="sm" onClick={() => closeMutation.mutate(task._id)} disabled={closeMutation.isPending}><X className="h-3 w-3 mr-1" /> Close</Button>
                            </>
                          )}
                          {task.status === "in_progress" && (
                            <>
                              <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}><Eye className="h-3 w-3 mr-1" /> View</Button>
                              <Button variant="ghost" size="sm" onClick={() => completeTaskMutation.mutate({ taskId: task._id })} disabled={completeTaskMutation.isPending}><CheckCircle2 className="h-3 w-3 mr-1" /> Complete</Button>
                            </>
                          )}
                          {["completed", "closed", "cancelled"].includes(task.status) && (
                            <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}><Eye className="h-3 w-3 mr-1" /> View</Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {statusTabs.filter(t => t.value !== "all").map((tab) => (
            <TabsContent key={tab.value} value={tab.value} className="mt-4">
              {tasks.filter(t => t.status === tab.value).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No {tab.label.toLowerCase()} tasks</div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {tasks.filter(t => t.status === tab.value).map((task) => (
                    <Card key={task._id} className="relative">
                      <div className="absolute top-3 right-3">
                        <Badge className={STATUS_COLORS[task.status] || "bg-muted"}>{task.status.replace("_", " ")}</Badge>
                      </div>
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground line-clamp-1">{task.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(task.startDate)} - {formatDate(task.endDate)}</span>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {task.location || "Not specified"}</span>
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {task.workersJoined}/{task.workersNeeded}</span>
                          <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatINR(task.paymentAmount)}/{task.paymentType.replace("_", " ")}</span>
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between">
                          <Badge className={PARTICIPANT_STATUS_COLORS.applied} variant="secondary">{task.participants.filter(p => p.status === "applied").length} Applied</Badge>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}><Eye className="h-3 w-3 mr-1" /> View</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Group Task" : "Create Group Task"}</DialogTitle>
          </DialogHeader>
          <form id="task-form" onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="title">Task Title</Label>
                <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g., Harvest 10 acres of wheat" required />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the work, crops, equipment needed, etc." rows={3} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v as GroupTaskCategory })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}><div className="flex items-center gap-2">{c.icon}{c.label}</div></SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Village, District, State" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="startTime">Start Time</Label>
                <Input id="startTime" type="time" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endTime">End Time</Label>
                <Input id="endTime" type="time" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="workersNeeded">Workers Needed</Label>
                <Input id="workersNeeded" type="number" value={formData.workersNeeded} onChange={(e) => setFormData({ ...formData, workersNeeded: Number(e.target.value) })} min={1} max={50} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="paymentType">Payment Type</Label>
                <Select value={formData.paymentType} onValueChange={(v) => setFormData({ ...formData, paymentType: v as PaymentType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PAYMENT_TYPES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="paymentAmount">Payment Amount (₹)</Label>
                <Input id="paymentAmount" type="number" value={formData.paymentAmount} onChange={(e) => setFormData({ ...formData, paymentAmount: e.target.value })} min="1" required />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="requiredSkills">Required Skills (comma separated)</Label>
                <Input id="requiredSkills" value={formData.requiredSkills} onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })} placeholder="e.g., tractor driving, pesticide application" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="experienceRequired">Min Experience (years)</Label>
                <Input id="experienceRequired" type="number" value={formData.experienceRequired} onChange={(e) => setFormData({ ...formData, experienceRequired: Number(e.target.value) })} min="0" />
              </div>
              <div className="flex items-center gap-4 md:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Input type="checkbox" checked={formData.isPublic} onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })} />
                  <span className="text-sm">Public (visible to nearby workers)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Input type="checkbox" checked={formData.allowAutoApprove} onChange={(e) => setFormData({ ...formData, allowAutoApprove: e.target.checked })} />
                  <span className="text-sm">Auto-approve applications</span>
                </label>
              </div>
            </div>
          </form>
          <DialogFooter>
              <Button variant="outline" onClick={() => { setCreateOpen(false); setEditingTask(null); resetForm(); }}>Cancel</Button>
              <Button type="submit" form="task-form" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "Saving..." : editingTask ? "Update Task" : "Create Task"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Task Dialog */}
        <Dialog open={!!viewingTask} onOpenChange={(open) => { if (!open) setViewingTask(null); }}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{viewingTask?.title}</DialogTitle>
            </DialogHeader>
            {viewingTask && (
              <div className="space-y-4 py-4">
                <div className="grid gap-4 md:grid-cols-2 text-sm">
                  <div><span className="text-muted-foreground">Category:</span> <span className="ml-2 capitalize">{viewingTask.category.replace("_", " ")}</span></div>
                  <div><span className="text-muted-foreground">Location:</span> <span className="ml-2">{viewingTask.location || "Not specified"}</span></div>
                  <div><span className="text-muted-foreground">Dates:</span> <span className="ml-2">{formatDate(viewingTask.startDate)} - {formatDate(viewingTask.endDate)}</span></div>
                  <div><span className="text-muted-foreground">Time:</span> <span className="ml-2">{viewingTask.startTime} - {viewingTask.endTime}</span></div>
                  <div><span className="text-muted-foreground">Workers:</span> <span className="ml-2">{viewingTask.workersJoined}/{viewingTask.workersNeeded}</span></div>
                  <div><span className="text-muted-foreground">Payment:</span> <span className="ml-2">{formatINR(viewingTask.paymentAmount)}/{viewingTask.paymentType.replace("_", " ")}</span></div>
                  <div><span className="text-muted-foreground">Status:</span> <Badge className={`${STATUS_COLORS[viewingTask.status] || "bg-muted"} ml-2`}>{viewingTask.status.replace("_", " ")}</Badge></div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h4 className="font-semibold">Description</h4>
                  <p className="text-sm text-muted-foreground">{viewingTask.description}</p>
                </div>
                {viewingTask.requiredSkills.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {viewingTask.requiredSkills.map((s, i) => <Badge key={i} variant="secondary">{s}</Badge>)}
                    </div>
                  </div>
                )}
                <Separator />
                <h4 className="font-semibold">Participants ({viewingTask.participants.length})</h4>
                {viewingTask.participants.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No participants yet</p>
                ) : (
                  <div className="space-y-2">
                    {viewingTask.participants.map((p) => (
                      <Card key={p._id} className="p-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-medium">{p.workerId && typeof p.workerId === "object" && p.workerId.name ? p.workerId.name.charAt(0) : "W"}</span>
                          </div>
                          <div>
                            <p className="font-medium text-sm">{p.workerId && typeof p.workerId === "object" ? p.workerId.name : "Worker"}</p>
                            <p className="text-xs text-muted-foreground">{p.workerId && typeof p.workerId === "object" ? p.workerId.email : ""}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={PARTICIPANT_STATUS_COLORS[p.status] || "bg-muted"}>{p.status}</Badge>
                          {p.status === "applied" && (() => {
                            const workerId = typeof p.workerId === "object" ? p.workerId._id : p.workerId;
                            return (
                              <>
                                <Button size="sm" variant="outline" onClick={() => approveWorkerMutation.mutate({ taskId: viewingTask._id, workerId })} disabled={approveWorkerMutation.isPending}><CheckCircle2 className="h-3 w-3 mr-1" /> Approve</Button>
                                <Button size="sm" variant="outline" onClick={() => { const reason = prompt("Rejection reason:"); if (reason) rejectWorkerMutation.mutate({ taskId: viewingTask._id, workerId, reason }); }}><X className="h-3 w-3 mr-1" /> Reject</Button>
                              </>
                            );
                          })()}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setViewingTask(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DashboardLayout>
  );
};

export default GroupTasksPage;