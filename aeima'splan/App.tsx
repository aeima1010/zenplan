
import React, { useState, useEffect } from 'react';
import { Calendar } from './components/Calendar';
import { TodoList } from './components/TodoList';
import { Modal } from './components/Modal';
import { CalendarEvent, TodoItem, EventType, SubTask } from './types';
import { EVENT_LABELS, EVENT_COLORS, getMonthKey, formatDate } from './constants';
import { Save, Menu, Plus, Trash2, CheckSquare, Square, RotateCcw, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Events state
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('zp_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Simple migration check: if old format (date) exists, convert to startDate/endDate
        return parsed.map((e: any) => {
            if (e.date && !e.startDate) {
                return { ...e, startDate: e.date, endDate: e.date };
            }
            return e;
        });
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Todos state
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    const saved = localStorage.getItem('zp_todos');
    return saved ? JSON.parse(saved) : [];
  });

  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // For mobile responsiveness
  
  // Modals
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [newEventStartDate, setNewEventStartDate] = useState('');
  const [newEventEndDate, setNewEventEndDate] = useState('');
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventType, setNewEventType] = useState<EventType>(EventType.WORK);

  const [isTodoModalOpen, setIsTodoModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
  const [todoContent, setTodoContent] = useState('');
  const [todoRemarks, setTodoRemarks] = useState('');
  const [todoDeadline, setTodoDeadline] = useState('');
  const [todoSubTasks, setTodoSubTasks] = useState<SubTask[]>([]);
  const [newSubTaskInput, setNewSubTaskInput] = useState('');

  const [isRecycleBinOpen, setIsRecycleBinOpen] = useState(false);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('zp_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('zp_todos', JSON.stringify(todos));
  }, [todos]);

  // --- Handlers: Calendar ---
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const openAddEventModal = (dateStr: string) => {
    const safeDate = dateStr || formatDate(new Date());
    setEditingEventId(null);
    setNewEventStartDate(safeDate);
    setNewEventEndDate(safeDate); 
    setNewEventTitle('');
    setNewEventDescription('');
    setNewEventType(EventType.WORK);
    setIsEventModalOpen(true);
  };

  const openEditEventModal = (event: CalendarEvent) => {
    setEditingEventId(event.id);
    setNewEventStartDate(event.startDate);
    setNewEventEndDate(event.endDate);
    setNewEventTitle(event.title);
    setNewEventDescription(event.description || '');
    setNewEventType(event.type);
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = () => {
    if (!newEventTitle.trim()) return;
    
    // Ensure end date is not before start date
    const finalStartDate = newEventStartDate;
    let finalEndDate = newEventEndDate;
    if (finalEndDate < finalStartDate) {
        finalEndDate = finalStartDate;
    }

    if (editingEventId) {
        // Update existing
        setEvents(events.map(e => e.id === editingEventId ? {
            ...e,
            startDate: finalStartDate,
            endDate: finalEndDate,
            title: newEventTitle,
            description: newEventDescription,
            type: newEventType
        } : e));
    } else {
        // Create new
        const newEvent: CalendarEvent = {
            id: crypto.randomUUID(),
            startDate: finalStartDate,
            endDate: finalEndDate,
            title: newEventTitle,
            description: newEventDescription,
            type: newEventType,
        };
        setEvents([...events, newEvent]);
    }
    
    setIsEventModalOpen(false);
  };

  const handleDeleteEvent = (id: string) => {
    if (window.confirm("Delete this event?")) {
        setEvents(events.filter(e => e.id !== id));
        setIsEventModalOpen(false); // Close modal if deleting from there
    }
  };

  // --- Handlers: Todos ---
  const handleAddTodos = (newItems: Omit<TodoItem, 'id'>[]) => {
    const itemsWithIds = newItems.map(item => ({
      ...item,
      id: crypto.randomUUID(),
      subTasks: item.subTasks || [],
      isDeleted: false
    }));
    setTodos([...todos, ...itemsWithIds]);
  };

  const openAddEmptyTodo = () => {
    const newId = crypto.randomUUID();
    const newTodo: TodoItem = {
      id: newId,
      content: '',
      remarks: '',
      isCompleted: false,
      monthKey: getMonthKey(currentDate),
      subTasks: [],
      isDeleted: false
    };
    setEditingTodo(newTodo);
    setTodoContent('');
    setTodoRemarks('');
    setTodoDeadline('');
    setTodoSubTasks([]);
    setIsTodoModalOpen(true);
  };

  const handleToggleTodo = (id: string) => {
    const now = new Date().toISOString();
    setTodos(todos.map(t => t.id === id ? { 
        ...t, 
        isCompleted: !t.isCompleted, 
        completedAt: !t.isCompleted ? now : undefined 
    } : t));
  };

  const openEditTodoModal = (todo: TodoItem) => {
    setEditingTodo(todo);
    setTodoContent(todo.content);
    setTodoRemarks(todo.remarks);
    setTodoDeadline(todo.deadline || '');
    setTodoSubTasks(todo.subTasks || []);
    setIsTodoModalOpen(true);
  };

  const handleSaveTodo = () => {
    if (!editingTodo) return;
    if (!todoContent.trim()) {
        alert("Task content cannot be empty");
        return;
    }

    const updatedTodoItem: TodoItem = {
        ...editingTodo,
        content: todoContent,
        remarks: todoRemarks,
        subTasks: todoSubTasks,
        deadline: todoDeadline || undefined,
        isDeleted: editingTodo.isDeleted || false,
        // Preserve completedAt if it exists, don't overwrite unless necessary logic requires it
        completedAt: editingTodo.completedAt
    };

    const exists = todos.find(t => t.id === editingTodo.id);
    if (exists) {
        setTodos(todos.map(t => t.id === editingTodo.id ? updatedTodoItem : t));
    } else {
        setTodos([...todos, updatedTodoItem]);
    }
    
    setIsTodoModalOpen(false);
    setEditingTodo(null);
  };
  
  // Soft Delete
  const handleSoftDeleteTodo = (id: string) => {
      setTodos(todos.map(t => t.id === id ? { ...t, isDeleted: true } : t));
  }

  // Restore from Recycle Bin
  const handleRestoreTodo = (id: string) => {
      setTodos(todos.map(t => t.id === id ? { ...t, isDeleted: false } : t));
  }

  // Permanent Delete
  const handlePermanentDeleteTodo = (id: string) => {
      if(window.confirm("Permanently delete this task? This cannot be undone.")) {
          setTodos(todos.filter(t => t.id !== id));
      }
  }

  // --- Handlers: Subtasks ---
  const handleAddSubTask = () => {
      if (!newSubTaskInput.trim()) return;
      const newSubTask: SubTask = {
          id: crypto.randomUUID(),
          content: newSubTaskInput,
          isCompleted: false
      };
      setTodoSubTasks([...todoSubTasks, newSubTask]);
      setNewSubTaskInput('');
  };

  const handleToggleSubTask = (subTaskId: string) => {
      setTodoSubTasks(todoSubTasks.map(st => 
          st.id === subTaskId ? { ...st, isCompleted: !st.isCompleted } : st
      ));
  };

  const handleDeleteSubTask = (subTaskId: string) => {
      setTodoSubTasks(todoSubTasks.filter(st => st.id !== subTaskId));
  };


  // --- Render ---
  return (
    <div className="flex h-screen w-full bg-gray-50 font-sans text-gray-900">
      
      {/* Mobile Sidebar Toggle */}
      <button 
        className="lg:hidden fixed bottom-6 right-6 z-50 bg-pink-500 text-white p-3 rounded-full shadow-lg shadow-pink-200"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        <Menu />
      </button>

      {/* Main Content (Calendar) */}
      <main className="flex-1 p-4 lg:p-6 flex flex-col h-full overflow-hidden transition-all duration-300">
        <header className="mb-4">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-rose-400">
                ZenPlan
            </h1>
            <p className="text-gray-500 font-medium">
              Manage your days & goals efficiently
            </p>
        </header>

        <div className="flex-1 overflow-hidden">
            <Calendar 
                currentDate={currentDate}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                events={events}
                onAddEvent={openAddEventModal}
                onEditEvent={openEditEventModal}
            />
        </div>
      </main>

      {/* Sidebar (Todos) */}
      <aside className={`
        fixed inset-y-0 right-0 z-40 w-full sm:w-96 transform transition-transform duration-300 ease-in-out lg:static lg:transform-none
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
         <TodoList 
            currentMonthKey={getMonthKey(currentDate)}
            todos={todos}
            onToggleTodo={handleToggleTodo}
            onEditTodo={openEditTodoModal}
            onDeleteTodo={handleSoftDeleteTodo}
            onAddTodos={handleAddTodos}
            onAddEmptyTodo={openAddEmptyTodo}
            onOpenRecycleBin={() => setIsRecycleBinOpen(true)}
         />
      </aside>

      {/* --- EVENT MODAL --- */}
      <Modal 
        isOpen={isEventModalOpen} 
        onClose={() => setIsEventModalOpen(false)}
        title={editingEventId ? "Edit Event" : "Add Event"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
            <input 
              type="text" 
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none"
              placeholder="e.g. Meeting with Sarah"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              autoFocus
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input 
                type="date" 
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 outline-none"
                value={newEventStartDate}
                onChange={(e) => setNewEventStartDate(e.target.value)}
              />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input 
                type="date" 
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 outline-none"
                value={newEventEndDate}
                onChange={(e) => setNewEventEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Description / Remarks</label>
             <textarea 
               className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none resize-none"
               rows={3}
               placeholder="Add details, location, or notes..."
               value={newEventDescription}
               onChange={(e) => setNewEventDescription(e.target.value)}
             />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <div className="flex flex-wrap gap-2">
              {Object.values(EventType).map((type) => (
                <button
                  key={type}
                  onClick={() => setNewEventType(type)}
                  className={`
                    px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                    ${newEventType === type 
                      ? `${EVENT_COLORS[type]} ring-2 ring-offset-1 ring-gray-200` 
                      : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}
                  `}
                >
                  {EVENT_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
             {editingEventId && (
                <button 
                  onClick={() => handleDeleteEvent(editingEventId)}
                  className="px-4 py-2 bg-white text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
             )}
             <button 
                onClick={handleSaveEvent}
                className="flex-1 px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors flex items-center justify-center gap-2"
              >
                <Save size={18} />
                {editingEventId ? "Update Event" : "Save Event"}
              </button>
          </div>
        </div>
      </Modal>

      {/* --- TODO MODAL --- */}
      <Modal
        isOpen={isTodoModalOpen}
        onClose={() => setIsTodoModalOpen(false)}
        title={editingTodo?.id && todos.some(t => t.id === editingTodo.id) ? "Edit Task" : "New Task"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Content</label>
            <input 
              type="text" 
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 outline-none"
              placeholder="What needs to be done?"
              value={todoContent}
              onChange={(e) => setTodoContent(e.target.value)}
            />
          </div>

           <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline (Optional)</label>
            <input 
              type="date" 
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 outline-none"
              value={todoDeadline}
              onChange={(e) => setTodoDeadline(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remarks / Notes</label>
            <textarea 
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-400 outline-none resize-none"
              rows={3}
              placeholder="Any additional details..."
              value={todoRemarks}
              onChange={(e) => setTodoRemarks(e.target.value)}
            />
          </div>

          {/* Subtasks Section */}
          <div className="pt-2 border-t border-gray-100">
             <label className="block text-sm font-medium text-gray-700 mb-2">Subtasks</label>
             <div className="flex gap-2 mb-3">
                 <input 
                    type="text"
                    className="flex-1 text-sm p-2 border border-gray-200 rounded-lg focus:ring-1 focus:ring-pink-400 outline-none"
                    placeholder="Add a step..."
                    value={newSubTaskInput}
                    onChange={(e) => setNewSubTaskInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSubTask()}
                 />
                 <button 
                    onClick={handleAddSubTask}
                    className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-pink-50 hover:text-pink-600 transition-colors"
                 >
                     <Plus size={18} />
                 </button>
             </div>
             
             <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                 {todoSubTasks.map(st => (
                     <div key={st.id} className="flex items-center gap-2 group p-1.5 rounded-lg hover:bg-gray-50">
                         <button 
                            onClick={() => handleToggleSubTask(st.id)}
                            className={`flex-shrink-0 ${st.isCompleted ? 'text-pink-500' : 'text-gray-300 hover:text-pink-400'}`}
                         >
                            {st.isCompleted ? <CheckSquare size={16} /> : <Square size={16} />}
                         </button>
                         <span className={`flex-1 text-sm ${st.isCompleted ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                             {st.content}
                         </span>
                         <button 
                            onClick={() => handleDeleteSubTask(st.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity"
                         >
                             <XIconSmall />
                         </button>
                     </div>
                 ))}
                 {todoSubTasks.length === 0 && (
                     <p className="text-xs text-gray-400 text-center py-2 italic">No subtasks yet</p>
                 )}
             </div>
          </div>

          <button 
            onClick={handleSaveTodo}
            className="w-full mt-2 px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors flex items-center justify-center gap-2"
          >
            <Save size={18} />
            Save Task
          </button>
        </div>
      </Modal>

      {/* --- RECYCLE BIN MODAL --- */}
      <Modal
        isOpen={isRecycleBinOpen}
        onClose={() => setIsRecycleBinOpen(false)}
        title="Recycle Bin"
      >
          <div className="flex flex-col h-[60vh]">
              <div className="flex-1 overflow-y-auto space-y-3 p-1 custom-scrollbar">
                  {todos.filter(t => t.isDeleted).length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400">
                          <Trash2 size={48} className="mb-2 opacity-20" />
                          <p>Trash is empty</p>
                      </div>
                  ) : (
                      todos.filter(t => t.isDeleted).map(todo => (
                          <div key={todo.id} className="p-3 border border-gray-200 rounded-xl bg-gray-50 flex flex-col gap-2">
                              <div className="flex justify-between items-start">
                                  <span className="text-sm font-medium text-gray-600 line-through decoration-gray-400">
                                      {todo.content}
                                  </span>
                                  <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
                                      {todo.monthKey}
                                  </span>
                              </div>
                              <div className="flex justify-end gap-2 mt-1">
                                  <button 
                                    onClick={() => handleRestoreTodo(todo.id)}
                                    className="flex items-center gap-1 text-xs font-medium text-green-600 hover:bg-green-50 px-2 py-1.5 rounded-lg transition-colors"
                                  >
                                      <RotateCcw size={14} />
                                      Restore
                                  </button>
                                  <button 
                                    onClick={() => handlePermanentDeleteTodo(todo.id)}
                                    className="flex items-center gap-1 text-xs font-medium text-red-600 hover:bg-red-50 px-2 py-1.5 rounded-lg transition-colors"
                                  >
                                      <Trash2 size={14} />
                                      Delete Forever
                                  </button>
                              </div>
                          </div>
                      ))
                  )}
              </div>
              <div className="pt-4 border-t border-gray-100 text-center">
                  <button 
                    onClick={() => setIsRecycleBinOpen(false)}
                    className="text-gray-500 hover:text-gray-700 text-sm"
                  >
                      Close
                  </button>
              </div>
          </div>
      </Modal>

    </div>
  );
};

// Helper component just for the close icon in subtasks to avoid import clutter
const XIconSmall = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
);

export default App;
