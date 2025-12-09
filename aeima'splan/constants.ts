import { EventType } from './types';

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const EVENT_COLORS: Record<EventType, string> = {
  [EventType.WORK]: 'bg-blue-100 text-blue-700 border-blue-200',
  [EventType.PERSONAL]: 'bg-pink-100 text-pink-700 border-pink-200',
  [EventType.IMPORTANT]: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  [EventType.OTHER]: 'bg-gray-100 text-gray-700 border-gray-200',
};

export const EVENT_LABELS: Record<EventType, string> = {
  [EventType.WORK]: 'Work',
  [EventType.PERSONAL]: 'Personal',
  [EventType.IMPORTANT]: 'Important',
  [EventType.OTHER]: 'Other',
};

// Date Helpers
export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getMonthKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

export const isDateInRange = (targetDate: string, startDate: string, endDate: string): boolean => {
  // String comparison works for ISO YYYY-MM-DD format
  return targetDate >= startDate && targetDate <= endDate;
};