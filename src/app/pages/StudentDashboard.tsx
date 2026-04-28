import { useNavigate } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Alert, AlertDescription } from '../components/ui/alert';
import { useUser } from '../context/UserContext';
import { FolderKanban, Calendar, CheckCircle2, Clock, Users, MessageSquare, AlertCircle, Copy } from 'lucide-react';

export function StudentDashboard() {
  const { user, getStudentTasks, updateTaskStatus } = useUser();
  const navigate = useNavigate();
  
  const studentTasks = user?.uniqueId ? getStudentTasks(user.uniqueId) : [];
  const pendingTasks = studentTasks.filter(t => t.status === 'pending');
  const inProgressTasks = studentTasks.filter(t => t.status === 'in-progress');
  const completedTasks = studentTasks.filter(t => t.status === 'completed');
  
  // Group tasks by date for upcoming deadlines
  const upcomingDeadlines = studentTasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 4);
  
  const groupActivity = studentTasks.slice(0, 4).map((task, idx) => ({
    id: idx,
    user: task.assignedBy,
    action: `assigned task "${task.title}"`,
    time: new Date(task.createdAt).toLocaleDateString(),
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + task.assignedBy
  }));

  const copyToClipboard = () => {
    if (user?.uniqueId) {
      navigator.clipboard.writeText(user.uniqueId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Student Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's your assigned tasks</p>
      </div>

      {/* Unique ID Alert */}
      <Alert className="bg-blue-50 border-blue-200">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <div className="flex items-center justify-between">
            <span><strong>Your Unique Student ID: {user?.uniqueId}</strong> - Share this with your teacher to receive task assignments</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={copyToClipboard}
              className="gap-2"
            >
              <Copy className="w-4 h-4" />
              Copy
            </Button>
          </div>
        </AlertDescription>
      </Alert>

      {/* Quick Action Card */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Manage Your Tasks</h3>
              <p className="text-gray-600">View and update progress on your assigned tasks</p>
            </div>
            <Button onClick={() => navigate('/task-board')} className="gap-2">
              <FolderKanban className="w-4 h-4" />
              Go to Task Board
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Tasks Assigned</p>
                <p className="text-3xl">{studentTasks.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <FolderKanban className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-3xl">{pendingTasks.length}</p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">In Progress</p>
                <p className="text-3xl">{inProgressTasks.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Completed</p>
                <p className="text-3xl">{completedTasks.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Tasks - Takes 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Your Tasks</CardTitle>
                  <CardDescription>All tasks assigned to you by your teacher</CardDescription>
                </div>
                <Button variant="outline" size="sm">View All</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {studentTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No tasks assigned yet. Share your Student ID with your teacher to receive tasks.</p>
                  </div>
                ) : (
                  studentTasks.map((task) => (
                    <Card key={task.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-medium">{task.title}</h3>
                                <Badge variant={
                                  task.status === 'completed' ? 'default' :
                                  task.status === 'in-progress' ? 'secondary' :
                                  'outline'
                                }>
                                  {task.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  Due {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  task.priority === 'high' ? 'bg-red-100 text-red-700' :
                                  task.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                                  'bg-green-100 text-green-700'
                                }`}>
                                  {task.priority}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              {task.status !== 'completed' && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => updateTaskStatus(task.id, 'completed')}
                                >
                                  Mark Done
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Next deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingDeadlines.length === 0 ? (
                  <p className="text-sm text-gray-500">No upcoming deadlines</p>
                ) : (
                  upcomingDeadlines.map((task) => (
                    <div key={task.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        task.priority === 'high' ? 'bg-red-500' :
                        task.priority === 'medium' ? 'bg-orange-500' :
                        'bg-green-500'
                      }`}></div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm mb-1 font-medium">{task.title}</h4>
                        <p className="text-xs text-gray-600 mb-1">{task.description?.substring(0, 50)}</p>
                        <p className="text-xs text-gray-500">{new Date(task.dueDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Activity Feed */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Task Activity</CardTitle>
              <CardDescription>Recent task assignments from your teacher</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {groupActivity.length === 0 ? (
              <p className="text-sm text-gray-500">No activity yet</p>
            ) : (
              groupActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4">
                  <Avatar>
                    <AvatarImage src={activity.avatar} />
                    <AvatarFallback>{activity.user.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span> {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
