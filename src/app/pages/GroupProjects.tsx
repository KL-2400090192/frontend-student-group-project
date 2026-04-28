import { useState } from "react";
import { useUser, GroupProject, Task } from "../context/UserContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Alert, AlertDescription } from "../components/ui/alert";
import { CheckCircle2, Clock, AlertCircle, Plus, Edit2, Trash2, Users, Target } from "lucide-react";

export function GroupProjects() {
  const { user, isTeacher, isStudent, allProjects, setAllProjects, allTasks, setAllTasks } = useUser();
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [showLinkStudentDialog, setShowLinkStudentDialog] = useState(false);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<GroupProject | null>(null);
  const [linkedStudentId, setLinkedStudentId] = useState("");
  const [studentSearchId, setStudentSearchId] = useState("");

  // New project form state
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectDueDate, setProjectDueDate] = useState("");
  const [minMembers, setMinMembers] = useState("2");
  const [maxMembers, setMaxMembers] = useState("5");

  // New task form state
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [assignToStudentId, setAssignToStudentId] = useState("");

  const handleCreateProject = () => {
    if (!projectTitle || !projectDueDate) return;

    const newProject: GroupProject = {
      id: Date.now().toString(),
      title: projectTitle,
      description: projectDescription,
      createdBy: user?.id || "",
      createdAt: new Date().toISOString(),
      dueDate: projectDueDate,
      status: "active",
      minMembers: parseInt(minMembers),
      maxMembers: parseInt(maxMembers),
      tasks: [],
    };

    setAllProjects([...allProjects, newProject]);
    setProjectTitle("");
    setProjectDescription("");
    setProjectDueDate("");
    setMinMembers("2");
    setMaxMembers("5");
    setShowNewProjectDialog(false);
  };

  const handleLinkStudent = () => {
    if (!linkedStudentId || !user) return;
    
    if (user.linkedStudents && !user.linkedStudents.includes(linkedStudentId)) {
      const updatedUser = {
        ...user,
        linkedStudents: [...(user.linkedStudents || []), linkedStudentId],
      };
      // This would normally update via setUser, but we're keeping it simple
      setLinkedStudentId("");
      setShowLinkStudentDialog(false);
    }
  };

  const handleCreateTask = () => {
    if (!selectedProject || !taskTitle || !taskDueDate || !assignToStudentId) return;

    const newTask: Task = {
      id: Date.now().toString(),
      projectId: selectedProject.id,
      title: taskTitle,
      description: taskDescription,
      assignedTo: assignToStudentId,
      assignedBy: user?.id || "",
      dueDate: taskDueDate,
      status: "pending",
      priority: taskPriority as "low" | "medium" | "high",
      createdAt: new Date().toISOString(),
    };

    setAllTasks([...allTasks, newTask]);
    
    // Update project with new task
    const updatedProjects = allProjects.map((p) =>
      p.id === selectedProject.id ? { ...p, tasks: [...p.tasks, newTask] } : p
    );
    setAllProjects(updatedProjects);

    setTaskTitle("");
    setTaskDescription("");
    setTaskDueDate("");
    setTaskPriority("medium");
    setAssignToStudentId("");
    setShowTaskDialog(false);
  };

  const getStudentTasks = () => {
    return allTasks.filter((task) => task.assignedTo === user?.uniqueId);
  };

  const getTeacherProjects = () => {
    return allProjects.filter((project) => project.createdBy === user?.id);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "in-progress":
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  if (isTeacher) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold">Group Projects Management</h1>
            <p className="text-gray-600 mt-2">Create and manage student group projects</p>
          </div>
          <div className="flex gap-3">
            <Dialog open={showLinkStudentDialog} onOpenChange={setShowLinkStudentDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Users className="w-4 h-4" />
                  Link Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Link Student to Projects</DialogTitle>
                  <DialogDescription>
                    Enter the student's 5-digit unique ID to link them to your projects
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Enter 5-digit student ID"
                    value={linkedStudentId}
                    onChange={(e) => setLinkedStudentId(e.target.value)}
                    maxLength={5}
                  />
                  <Button onClick={handleLinkStudent} className="w-full">
                    Link Student
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showNewProjectDialog} onOpenChange={setShowNewProjectDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Project
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Group Project</DialogTitle>
                  <DialogDescription>
                    Set up a new group project for your students
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Project Title</label>
                    <Input
                      placeholder="e.g., Web Development Final Project"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      placeholder="Describe the project objectives and requirements"
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      rows={4}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium">Due Date</label>
                      <Input
                        type="date"
                        value={projectDueDate}
                        onChange={(e) => setProjectDueDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Min Members</label>
                      <Input
                        type="number"
                        min="1"
                        value={minMembers}
                        onChange={(e) => setMinMembers(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Max Members</label>
                      <Input
                        type="number"
                        min="1"
                        value={maxMembers}
                        onChange={(e) => setMaxMembers(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button onClick={handleCreateProject} className="w-full">
                    Create Project
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {getTeacherProjects().map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{project.title}</CardTitle>
                    <CardDescription>{project.description}</CardDescription>
                  </div>
                  <Badge variant={project.status === "active" ? "default" : "secondary"}>
                    {project.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Due Date</p>
                    <p className="font-semibold">{new Date(project.dueDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Team Size</p>
                    <p className="font-semibold">{project.minMembers}-{project.maxMembers} members</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Tasks ({project.tasks.length})
                  </p>
                  {project.tasks.length === 0 ? (
                    <p className="text-sm text-gray-500">No tasks assigned yet</p>
                  ) : (
                    <div className="space-y-2">
                      {project.tasks.map((task) => (
                        <div key={task.id} className="p-2 bg-gray-50 rounded text-sm">
                          <p className="font-medium">{task.title}</p>
                          <p className="text-gray-600 text-xs">To: {task.assignedTo}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Dialog open={showTaskDialog && selectedProject?.id === project.id} onOpenChange={setShowTaskDialog}>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() => setSelectedProject(project)}
                      variant="outline"
                      className="w-full gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Assign Task
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Assign Task to Student</DialogTitle>
                      <DialogDescription>
                        Create and assign a new task under this project
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Task Title</label>
                        <Input
                          placeholder="e.g., Database Design"
                          value={taskTitle}
                          onChange={(e) => setTaskTitle(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Student ID (5 digits)</label>
                        <Input
                          placeholder="e.g., 12345"
                          value={assignToStudentId}
                          onChange={(e) => setAssignToStudentId(e.target.value)}
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Description</label>
                        <Textarea
                          placeholder="Task details and requirements"
                          value={taskDescription}
                          onChange={(e) => setTaskDescription(e.target.value)}
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Due Date</label>
                          <Input
                            type="date"
                            value={taskDueDate}
                            onChange={(e) => setTaskDueDate(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Priority</label>
                          <Select value={taskPriority} onValueChange={setTaskPriority}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button onClick={handleCreateTask} className="w-full">
                        Create Task
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>

        {getTeacherProjects().length === 0 && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-gray-500">
                No projects created yet. Click "New Project" to get started!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Student View
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold">My Assignment Tasks</h1>
        <p className="text-gray-600 mt-2">Track and manage your assigned group project tasks</p>
      </div>

      {/* Student ID Display */}
      <Alert className="bg-blue-50 border-blue-200">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>Your Unique Student ID: {user?.uniqueId}</strong> - Share this with your teacher or team to track your work
        </AlertDescription>
      </Alert>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {getStudentTasks().map((task) => (
          <Card key={task.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{task.title}</CardTitle>
                  <CardDescription>{task.description}</CardDescription>
                </div>
                <Badge className={getPriorityColor(task.priority)}>
                  {task.priority}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <div className="flex items-center gap-2 mt-1">
                    {getStatusIcon(task.status)}
                    <span className="capitalize font-semibold">{task.status}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Due Date</p>
                  <p className="font-semibold">{new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-gray-500">Project ID: {task.projectId}</p>
              </div>

              <Button className="w-full">
                Start Task
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {getStudentTasks().length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-gray-500">
              No tasks assigned yet. Your teacher will assign tasks to your unique ID ({user?.uniqueId})
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
