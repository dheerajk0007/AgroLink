import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Calendar, MapPin, Users, IndianRupee, Clock, CheckCircle2, X, AlertTriangle, Send, ArrowRight, Briefcase } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatINR } from "@/lib/format";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { groupTaskService, GroupTask, GroupTaskCategory, GroupTaskStatus, PaymentType, ParticipantStatus } from "@/lib/groupTaskService";

const CATEGORIES: { value: GroupTaskCategory; label: string }[] = [
  { value: "harvesting", label: "Harvesting" },
  { value: "planting", label: "Planting" },
  { value: "weeding", label: "Weeding" },
  { value: "irrigation", label: "Irrigation" },
  { value: "fertilizing", label: "Fertilizing" },
  { value: "spraying", label: "Spraying" },
  { value: "land_preparation", label: "Land Preparation" },
  { value: "other", label: "Other" },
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

const PARTICIPANT_STATUS_COLORS: Record<ParticipantStatus, string> = {
  applied: "bg-blue-100 text-blue-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  joined: "bg-purple-100 text-purple-700",
  completed: "bg-emerald-100 text-emerald-700",
  left: "bg-gray-100 text-gray-700",
};

const WorkerGroupTasksPage = () => {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"browse" | "my">("browse");
  const [myActiveTab, setMyActiveTab] = useState<"all" | "applied" | "approved" | "joined">("all");
  const [browseCategory, setBrowseCategory] = useState<GroupTaskCategory | "all">("all");
  const [viewingTask, setViewingTask] = useState<GroupTask | null>(null);
  const [completionDays, setCompletionDays] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState<{ taskId: string; participantId: string } | null>(null);

  // Fetch browse tasks
  const { data: browseData, isLoading: browseLoading, refetch: refetchBrowse } = useQuery({
    queryKey: ["group-tasks", "browse", browseCategory],
    queryFn: () => groupTaskService.browse({ category: browseCategory === "all" ? undefined : browseCategory, status: "open" }),
    staleTime: 30000,
  });

  // Fetch worker's tasks
  const { data: myTasksData, isLoading: myTasksLoading, refetch: refetchMyTasks } = useQuery({
    queryKey: ["group-tasks", "worker"],
    queryFn: () => groupTaskService.getWorkerTasks(),
    staleTime: 30000,
  });

  // Mutations
  const applyMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.apply(taskId),
    onSuccess: (data) => {
      if (data.autoApproved) {
        toast.success("Application auto-approved! You can now join the task.");
      } else {
        toast.success("Application submitted successfully");
      }
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to apply");
    },
  });

  const joinMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.join(taskId),
    onSuccess: () => {
      toast.success("Successfully joined the task");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to join task");
    },
  });

  const leaveMutation = useMutation({
    mutationFn: (taskId: string) => groupTaskService.leave(taskId),
    onSuccess: () => {
      toast.success("Left the task");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to leave task");
    },
  });

  const submitCompletionMutation = useMutation({
    mutationFn: ({ taskId, daysWorked }: { taskId: string; daysWorked: number }) =>
      groupTaskService.submitCompletion(taskId, daysWorked),
    onSuccess: () => {
      toast.success("Completion submitted for approval");
      setViewingTask(null);
      setCompletionDays("");
      qc.invalidateQueries({ queryKey: ["group-tasks"] });
    },
    onError: (error: unknown) => {
      toast.error((error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to submit completion");
    },
  });

  const myTasks = myTasksData?.tasks || [];
  const browseTasks = browseData?.tasks || [];

  const getMyParticipation = (task: GroupTask) => task.myParticipation;
  const getParticipationStatus = (task: GroupTask) => getMyParticipation(task)?.status;
  const myFilteredTasks = myActiveTab === "all"
    ? myTasks
    : myTasks.filter((task) => getParticipationStatus(task) === myActiveTab);

  return (
    <DashboardLayout role="worker">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-foreground">Group Tasks</h1>
            <p className="text-sm text-muted-foreground">Find and join group work tasks from farmers</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "browse" | "my")} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="browse">Browse Tasks</TabsTrigger>
            <TabsTrigger value="my">My Tasks</TabsTrigger>
          </TabsList>

          {/* Browse Tab */}
          <TabsContent value="browse" className="mt-4">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <Select value={browseCategory} onValueChange={(v) => setBrowseCategory(v as GroupTaskCategory | "all")}>
                <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All Categories" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => refetchBrowse()}>
                <Loader2 className="h-4 w-4 mr-1" /> Refresh
              </Button>
            </div>

            {browseLoading ? (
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
            ) : browseTasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Briefcase className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No tasks available</h3>
                <p className="text-sm text-muted-foreground mb-4">No group tasks available in this category right now</p>
                <Button variant="outline" onClick={() => setBrowseCategory("all")}>Show All Categories</Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {browseTasks.map((task) => (
                  <Card key={task._id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground line-clamp-1">{task.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                        </div>
                        <Badge className={STATUS_COLORS[task.status] || "bg-muted"}>{task.status.replace("_", " ")}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(task.startDate)} - {formatDate(task.endDate)}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {task.location || "Not specified"}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {task.workersJoined}/{task.workersNeeded}</span>
                        <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatINR(task.paymentAmount)}/{task.paymentType.replace("_", " ")}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {task.requiredSkills.slice(0, 3).map((s, i) => <Badge key={i} variant="secondary">{s}</Badge>)}
                        {task.requiredSkills.length > 3 && <Badge variant="secondary">+{task.requiredSkills.length - 3} more</Badge>}
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">Posted by:</span>
                          <span className="font-medium">{task.farmerId && typeof task.farmerId === "object" ? task.farmerId.name : "Farmer"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => setViewingTask(task)}>
                            Details
                          </Button>
                          <Button onClick={() => applyMutation.mutate(task._id)} disabled={applyMutation.isPending || task.isFull} className="bg-emerald-600 hover:bg-emerald-700">
                            {task.isFull ? "Full" : applyMutation.isPending ? "Applying..." : "Apply Now"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* My Tasks Tab */}
          <TabsContent value="my" className="mt-4">
            <Tabs value={myActiveTab} onValueChange={(v) => setMyActiveTab(v as "all" | "applied" | "approved" | "joined")} className="w-full mb-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="applied">Applied</TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
                <TabsTrigger value="joined">Joined</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                {myTasksLoading ? (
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
                ) : myFilteredTasks.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Briefcase className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold mb-2">No tasks {myActiveTab !== "all" ? `with status "${myActiveTab}"` : ""}</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {myActiveTab === "applied" ? "Your applications will appear here" :
                       myActiveTab === "approved" ? "Approved tasks will appear here" :
                       myActiveTab === "joined" ? "Tasks you've joined will appear here" :
                       "Browse tasks to get started"}
                    </p>
                    {myActiveTab === "all" && (
                      <Button onClick={() => setActiveTab("browse")} className="bg-emerald-600 hover:bg-emerald-700">
                        <ArrowRight className="h-4 w-4 mr-1" /> Browse Tasks
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {myFilteredTasks.map((task) => {
                      const participation = getMyParticipation(task);
                      const status = participation?.status;
                      return (
                        <Card key={task._id} className="relative">
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <h4 className="font-semibold text-foreground line-clamp-1">{task.title}</h4>
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                              </div>
                              {status && <Badge className={PARTICIPANT_STATUS_COLORS[status] || "bg-muted"}>{status}</Badge>}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(task.startDate)} - {formatDate(task.endDate)}</span>
                              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {task.location || "Not specified"}</span>
                              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {task.workersJoined}/{task.workersNeeded}</span>
                              <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatINR(task.paymentAmount)}/{task.paymentType.replace("_", " ")}</span>
                            </div>
                            <Separator />
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm">
                                <span className="text-muted-foreground">Farmer:</span>
                                <span className="font-medium">{task.farmerId && typeof task.farmerId === "object" ? task.farmerId.name : "Farmer"}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {status === "applied" && (
                                  <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}>
                                    <Loader2 className="h-3 w-3 mr-1" /> Pending Approval
                                  </Button>
                                )}
                                {status === "approved" && !participation?.joinedAt && (
                                  <Button size="sm" onClick={() => joinMutation.mutate(task._id)} disabled={joinMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700">
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Join Task
                                  </Button>
                                )}
                                {status === "joined" && !participation?.completedAt && (
                                  <>
                                    <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}><CheckCircle2 className="h-3 w-3 mr-1" /> Submit Completion</Button>
                                    <Button variant="ghost" size="sm" onClick={() => leaveMutation.mutate(task._id)} disabled={leaveMutation.isPending}><X className="h-3 w-3 mr-1" /> Leave</Button>
                                  </>
                                )}
                                {status === "completed" && (
                                  <Badge className="bg-emerald-100 text-emerald-700">Completed</Badge>
                                )}
                                {status === "rejected" && (
                                  <Badge className="bg-red-100 text-red-700">Rejected</Badge>
                                )}
                                {status === "left" && (
                                  <Badge className="bg-gray-100 text-gray-700">Left</Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              {["applied", "approved", "joined"].map((tabStatus) => (
                <TabsContent key={tabStatus} value={tabStatus} className="mt-4">
                  {myTasks.filter(t => getMyParticipation(t)?.status === tabStatus).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No {tabStatus} tasks</div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {myTasks.filter(t => getMyParticipation(t)?.status === tabStatus).map((task) => (
                        <Card key={task._id} className="relative">
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-semibold text-foreground line-clamp-1">{task.title}</h4>
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                              </div>
                              <Badge className={PARTICIPANT_STATUS_COLORS[tabStatus] || "bg-muted"}>{tabStatus}</Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {formatDate(task.startDate)} - {formatDate(task.endDate)}</span>
                              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {task.location || "Not specified"}</span>
                              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {task.workersJoined}/{task.workersNeeded}</span>
                              <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {formatINR(task.paymentAmount)}/{task.paymentType.replace("_", " ")}</span>
                            </div>
                            <Separator />
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm">
                                <span className="text-muted-foreground">Farmer:</span>
                                <span className="font-medium">{task.farmerId && typeof task.farmerId === "object" ? task.farmerId.name : "Farmer"}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {tabStatus === "approved" && !getMyParticipation(task)?.joinedAt && (
                                  <Button size="sm" onClick={() => joinMutation.mutate(task._id)} disabled={joinMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700">
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Join
                                  </Button>
                                )}
                                {tabStatus === "joined" && !getMyParticipation(task)?.completedAt && (
                                  <>
                                    <Button variant="ghost" size="sm" onClick={() => setViewingTask(task)}><CheckCircle2 className="h-3 w-3 mr-1" /> Submit Completion</Button>
                                    <Button variant="ghost" size="sm" onClick={() => leaveMutation.mutate(task._id)} disabled={leaveMutation.isPending}><X className="h-3 w-3 mr-1" /> Leave</Button>
                                  </>
                                )}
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
          </TabsContent>
        </Tabs>
      </div>

      {/* View Task Dialog */}
      <Dialog open={!!viewingTask} onOpenChange={(open) => { if (!open) setViewingTask(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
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
                <div><span className="text-muted-foreground">Farmer:</span> <span className="ml-2">{viewingTask.farmerId && typeof viewingTask.farmerId === "object" ? viewingTask.farmerId.name : "Farmer"}</span></div>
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
              {viewingTask.experienceRequired > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Experience Required</h4>
                  <p className="text-sm">{viewingTask.experienceRequired} years</p>
                </div>
              )}
              <Separator />
              {/* Task Progress Tracking */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <h4 className="font-semibold">Task Progress</h4>
                  <span className="text-xs font-medium text-muted-foreground">
                    {viewingTask.workersJoined} / {viewingTask.workersNeeded} workers joined ({viewingTask.status.replace("_", " ")})
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{
                      width: `${Math.min(100, Math.round((viewingTask.workersJoined / Math.max(1, viewingTask.workersNeeded)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Work with Co-workers */}
              <div className="space-y-2">
                <h4 className="font-semibold">Team &amp; Co-workers ({viewingTask.participants?.length || 0})</h4>
                {!viewingTask.participants || viewingTask.participants.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No co-workers have joined this task yet.</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {viewingTask.participants.map((p) => {
                      const wName = p.workerId && typeof p.workerId === "object" ? p.workerId.name : "Worker";
                      return (
                        <div key={p._id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                              {wName.charAt(0).toUpperCase()}
                            </span>
                            <span className="font-medium truncate">{wName}</span>
                          </div>
                          <Badge className={PARTICIPANT_STATUS_COLORS[p.status] || "bg-muted"}>{p.status}</Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {getMyParticipation(viewingTask)?.status === "joined" && !getMyParticipation(viewingTask)?.completedAt && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h4 className="font-semibold">Submit Work Completion</h4>
                    <div className="space-y-2">
                      <Label htmlFor="daysWorked">Days Worked</Label>
                      <Input id="daysWorked" type="number" value={completionDays} onChange={(e) => setCompletionDays(e.target.value)} min="1" max="60" placeholder="Enter days worked" />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => { if (completionDays) submitCompletionMutation.mutate({ taskId: viewingTask._id, daysWorked: Number(completionDays) }); }} disabled={submitCompletionMutation.isPending || !completionDays} className="bg-emerald-600 hover:bg-emerald-700">
                        {submitCompletionMutation.isPending ? "Submitting..." : "Submit Completion"}
                      </Button>
                      <Button variant="outline" onClick={() => { setCompletionDays(""); setViewingTask(null); }}>Cancel</Button>
                    </div>
                  </div>
                </>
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

export default WorkerGroupTasksPage;