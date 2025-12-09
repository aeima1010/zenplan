
export enum EventType {
  WORK = 'work',
  PERSONAL = 'personal',
  IMPORTANT = 'important',
  OTHER = 'other',
}

export interface CalendarEvent {
  id: string;
  startDate: string; // ISO string YYYY-MM-DD
  endDate: string;   // ISO string YYYY-MM-DD
  title: string;
  type: EventType;
  description?: string;
}

export interface SubTask {
  id: string;
  content: string;
  isCompleted: boolean;
}

export interface TodoItem {
  id: string;
  content: string;
  remarks: string;
  isCompleted: boolean;
  monthKey: string; // YYYY-MM to filter by month
  subTasks: SubTask[];
  deadline?: string; // ISO string YYYY-MM-DD
  isDeleted?: boolean; // Soft delete flag
  completedAt?: string; // ISO string timestamp for sorting
}

export interface DayData {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  dateString: string;
}

export enum ViewState {
  CALENDAR = 'calendar',
  TODO = 'todo', // Mostly for mobile toggle
}
