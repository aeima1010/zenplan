
import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { WEEKDAYS, formatDate, EVENT_COLORS, isDateInRange } from '../constants';
import { DayData, CalendarEvent } from '../types';

interface CalendarProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  events: CalendarEvent[];
  onAddEvent: (dateStr: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export const Calendar: React.FC<CalendarProps> = ({ 
  currentDate, 
  onPrevMonth, 
  onNextMonth, 
  events,
  onAddEvent,
  onEditEvent
}) => {
  
  const days = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    const daysInMonth = lastDayOfMonth.getDate();
    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday
    
    const calendarDays: DayData[] = [];
    
    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = 0; i < startingDayOfWeek; i++) {
      const dayNum = prevMonthLastDay - startingDayOfWeek + 1 + i;
      const date = new Date(year, month - 1, dayNum);
      calendarDays.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        dateString: formatDate(date)
      });
    }
    
    // Current month days
    const todayStr = formatDate(new Date());
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateString = formatDate(date);
      calendarDays.push({
        date,
        isCurrentMonth: true,
        isToday: dateString === todayStr,
        dateString
      });
    }
    
    // Next month padding (to fill 6 rows max = 42 cells)
    const remainingCells = 42 - calendarDays.length;
    for (let i = 1; i <= remainingCells; i++) {
      const date = new Date(year, month + 1, i);
      calendarDays.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        dateString: formatDate(date)
      });
    }
    
    return calendarDays;
  }, [currentDate]);

  const monthYearString = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden ring-1 ring-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white z-10">
        <h2 className="text-2xl font-bold text-gray-800 tracking-tight">{monthYearString}</h2>
        <div className="flex items-center gap-2">
          <button 
            onClick={onPrevMonth}
            className="p-2 rounded-full hover:bg-pink-50 text-gray-600 hover:text-pink-600 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={onNextMonth}
            className="p-2 rounded-full hover:bg-pink-50 text-gray-600 hover:text-pink-600 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/80">
        {WEEKDAYS.map(day => (
          <div key={day} className="py-3 text-center text-xs font-bold text-gray-400 uppercase tracking-wider border-r border-gray-100 last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 flex-1 auto-rows-fr overflow-y-auto bg-gray-200 gap-[1px]">
        {days.map((day) => {
          // Find events that overlap with this day
          const dayEvents = events.filter(e => isDateInRange(day.dateString, e.startDate, e.endDate));
          
          return (
            <div 
              key={day.dateString}
              className={`
                relative flex flex-col min-h-[100px] p-2 transition-colors group
                ${day.isCurrentMonth ? 'bg-white' : 'bg-gray-50'}
                ${day.isToday ? 'bg-pink-50/30' : ''}
              `}
              onClick={() => onAddEvent(day.dateString)}
            >
              {/* Date Number */}
              <div className="flex justify-between items-start mb-1">
                <span className={`
                  text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full transition-all select-none
                  ${day.isToday 
                    ? 'bg-pink-500 text-white shadow-md shadow-pink-200 scale-110' 
                    : day.isCurrentMonth 
                      ? 'text-gray-700' 
                      : 'text-gray-400'}
                `}>
                  {day.date.getDate()}
                </span>
                
                {/* Add Button */}
                <button 
                  className="opacity-0 group-hover:opacity-100 transition-all p-1 text-pink-500 hover:bg-pink-50 rounded-md transform hover:scale-110"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddEvent(day.dateString);
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Events List */}
              <div className="flex flex-col gap-1 overflow-y-auto max-h-[120px] custom-scrollbar">
                {dayEvents.map(event => (
                  <div 
                    key={`${event.id}-${day.dateString}`}
                    className={`
                      px-2 py-1 text-xs rounded border truncate cursor-pointer transition-all hover:scale-[1.02] hover:shadow-sm
                      ${EVENT_COLORS[event.type]}
                      ${event.startDate === day.dateString ? 'rounded-l-md ml-0' : 'rounded-l-none border-l-0 -ml-2 pl-3 opacity-90'}
                      ${event.endDate === day.dateString ? 'rounded-r-md mr-0' : 'rounded-r-none border-r-0 -mr-2 pr-3'}
                    `}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditEvent(event); 
                    }}
                    title={`${event.title}${event.description ? ` - ${event.description}` : ''}`}
                  >
                    {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
