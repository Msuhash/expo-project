export type TaskStatus = "ToDo" | "InProgress" | "Completed";

export type TaskPriority = "Low" | "Medium" | "High";

export interface TaskExpoSummary {
  id: string;
  name: string;
  status: string;
}

export interface TaskUserSummary {
  id: string;
  username: string;
  displayName: string | null;
}

export interface TaskChecklistSummary {
  id: string;
  title: string;
  isCompleted: boolean;
  position: number;
}

export interface TaskCommentSummary {
  id: string;
  comment: string;
  createdAt: string;
  authorId: string;
  author?: TaskUserSummary;
}

export interface Task {
  id: string;
  expoId: string;
  createdById: string;
  assigneeId: string;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  deadline?: string | null;
  createdAt: string;
  updatedAt: string;
  expo?: TaskExpoSummary;
  createdBy?: TaskUserSummary;
  assignee: TaskUserSummary;
  checklistItems?: TaskChecklistSummary[];
  comments?: TaskCommentSummary[];
}

export interface CreateTaskPayload {
  assigneeId: string;
  title: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  deadline?: string;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export interface QueryTasksParams {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  createdById?: string;
  search?: string;
}

export interface TaskChecklistItem {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  completedById: string | null;
  completedAt: string | null;
  completedBy?: TaskUserSummary | null;
}

export interface CreateChecklistItemPayload {
  title: string;
  position?: number;
}

export interface UpdateChecklistItemPayload {
  title?: string;
  position?: number;
  isCompleted?: boolean;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  author?: TaskUserSummary;
}

export interface CreateCommentPayload {
  comment: string;
}

export type UpdateCommentPayload = Partial<CreateCommentPayload>;

export interface TaskMessageResponse {
  message: string;
}
