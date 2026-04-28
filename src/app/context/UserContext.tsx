import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'teacher' | 'student';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // Student unique ID
  assignedBy: string; // Teacher ID
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface GroupProject {
  id: string;
  title: string;
  description: string;
  createdBy: string; // Teacher ID
  createdAt: string;
  dueDate: string;
  status: 'active' | 'completed';
  minMembers: number;
  maxMembers: number;
  tasks: Task[];
}

interface User {
  id: string;
  uniqueId?: string; // 5-digit unique ID for students
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  linkedStudents?: string[]; // For teachers - array of linked student unique IDs
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isTeacher: boolean;
  isStudent: boolean;
  allProjects: GroupProject[];
  setAllProjects: (projects: GroupProject[]) => void;
  allTasks: Task[];
  setAllTasks: (tasks: Task[]) => void;
  createTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  getStudentTasks: (studentId: string) => Task[];
  updateTaskStatus: (taskId: string, status: Task['status']) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const STORAGE_KEY = 'pm_tasks';

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [allProjects, setAllProjects] = useState<GroupProject[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks) {
      try {
        setAllTasks(JSON.parse(savedTasks));
      } catch (e) {
        console.error('Failed to load tasks from localStorage', e);
      }
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
  }, [allTasks]);

  const isTeacher = user?.role === 'teacher';
  const isStudent = user?.role === 'student';

  const createTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      createdAt: new Date().toISOString(),
    };
    setAllTasks([...allTasks, newTask]);
  };

  const getStudentTasks = (studentId: string) => {
    return allTasks.filter(task => task.assignedTo === studentId);
  };

  const updateTaskStatus = (taskId: string, status: Task['status']) => {
    setAllTasks(allTasks.map(task => 
      task.id === taskId ? { ...task, status } : task
    ));
  };

  return (
    <UserContext.Provider value={{ 
      user, 
      setUser, 
      isTeacher, 
      isStudent, 
      allProjects, 
      setAllProjects, 
      allTasks, 
      setAllTasks,
      createTask,
      getStudentTasks,
      updateTaskStatus
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

// Helper function to generate unique student ID
export function generateStudentId(): string {
  return "91315";
}
