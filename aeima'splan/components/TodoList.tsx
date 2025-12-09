
import React, { useState } from 'react';
import { CheckSquare, Square, Edit2, Sparkles, Loader2, Trash2, Plus, ListTodo, CalendarClock, RotateCcw } from 'lucide-react';
import { TodoItem } from '../types';
import { generateTasksFromGoal } from '../services/geminiService';

interface TodoListProps {
  currentMonthKey: string;
  todos: TodoItem[];
  onToggleTodo: (id: string) => void;
  onEditTodo: (todo: TodoItem) => void;
  onDeleteTodo: (id: string) => void;
  onAddTodos: (newTodos: Omit<TodoItem, 'id'>[]) => void;
  onAddEmptyTodo: () => void;
  onOpenRecycleBin: () => void;
}

export const TodoList: React.FC<TodoListProps> = ({ 
  currentMonthKey, 
  todos, 
  onToggleTodo,
  onEditTodo,
  onDeleteTodo,
  onAddTodos,
  onAddEmptyTodo,
  onOpenRecycleBin
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiInput, setShowAiInput] = useState(false);

  // Filter only current month's todos AND not deleted
  // Then Sort: Incomplete first, then Completed (sorted by completedAt)
  const monthlyTodos = todos
    .filter(t => t.monthKey === currentMonthKey && !t.isDeleted)
    .sort((a, b) => {
        // 1. Completion status: Incomplete first
        if (a.isCompleted !== b.isCompleted) {
            return a.isCompleted ? 1 : -1;
        }
        // 2. If both completed, sort by completedAt (asc)
        if (a.isCompleted && b.isCompleted) {
            const timeA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
            const timeB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
            return timeA - timeB;
        }
        // 3. If both incomplete, keep generic order (newest created typically at bottom of array anyway)
        return 0;
    });

  const completedCount = monthlyTodos.filter(t => t.isCompleted).length;
  const progress = monthlyTodos.length > 0 ? (completedCount / monthlyTodos.length) * 100 : 0;

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const newTasks = await generateTasksFromGoal(aiPrompt, currentMonthKey);
      onAddTodos(newTasks);
      setAiPrompt('');
      setShowAiInput(false);
    } catch (error) {
      alert("AI Generation failed. Check your API Key or try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const isOverdue = (deadlineStr?: string) => {
      if (!deadlineStr) return false;
      const today = new Date();
      today.setHours(0,0,0,0);
      const deadline = new Date(deadlineStr);
      return deadline < today;
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-gray-100 shadow-xl z-20">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-gradient-to-br from-white to-pink-50/30">
        <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span className="bg-pink-100 p-1.5 rounded-lg text-pink-600">
                <CheckSquare size={20} />
            </span>
            Monthly Tasks
            </h3>
            <button 
                onClick={onOpenRecycleBin}
                className="p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-full transition-colors"
                title="Recycle Bin"
            >
                <Trash2 size={18} />
            </button>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {completedCount} of {monthlyTodos.length} completed
        </p>
        
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-gray-100 rounded-full mt-3 overflow-hidden">
          <div 
            className="h-full bg-pink-500 transition-all duration-500 ease-out rounded-full shadow-[0_0_10px_rgba(236,72,153,0.5)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* AI Action Area */}
      <div className="px-6 py-4 border-b border-gray-100 bg-pink-50/30">
        {!showAiInput ? (
          <div className="flex gap-2">
             <button 
              onClick={onAddEmptyTodo}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-white border border-pink-100 rounded-xl text-sm font-medium text-gray-700 hover:bg-pink-50 hover:border-pink-200 transition-all shadow-sm group"
            >
              <Plus size={16} className="text-pink-400 group-hover:text-pink-600" />
              Add Task
            </button>
            <button 
              onClick={() => setShowAiInput(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-pink-500 rounded-xl text-sm font-medium text-white hover:bg-pink-600 transition-all shadow-sm shadow-pink-200"
            >
              <Sparkles size={16} />
              AI Plan
            </button>
          </div>
        ) : (
          <div className="space-y-2 animate-fade-in">
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. 'Plan a study schedule for React'"
              className="w-full text-sm p-3 rounded-lg border border-pink-200 focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none resize-none bg-white"
              rows={2}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setShowAiInput(false)}
                className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700"
                disabled={isGenerating}
              >
                Cancel
              </button>
              <button 
                onClick={handleAiGenerate}
                disabled={isGenerating || !aiPrompt.trim()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-pink-500 text-white text-xs font-medium rounded-lg hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Generate
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {monthlyTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400 text-sm text-center px-6">
            <div className="bg-pink-50 p-3 rounded-full mb-3">
              <CheckSquare size={24} className="text-pink-300" />
            </div>
            <p>No tasks for this month.</p>
            <p>Add one manually or ask AI to plan it!</p>
          </div>
        ) : (
          monthlyTodos.map(todo => {
            const subTaskCount = todo.subTasks?.length || 0;
            const completedSubTasks = todo.subTasks?.filter(st => st.isCompleted).length || 0;
            const overdue = !todo.isCompleted && isOverdue(todo.deadline);
            
            return (
              <div 
                key={todo.id}
                className={`
                  group relative p-3 rounded-xl border transition-all duration-200
                  ${todo.isCompleted ? 'bg-gray-50 border-gray-100 opacity-75' : 'bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-pink-200'}
                `}
              >
                <div className="flex items-start gap-3">
                  <button 
                    onClick={() => onToggleTodo(todo.id)}
                    className={`mt-1 flex-shrink-0 transition-colors ${todo.isCompleted ? 'text-pink-500' : 'text-gray-300 hover:text-pink-400'}`}
                  >
                    {todo.isCompleted ? <CheckSquare size={20} /> : <Square size={20} />}
                  </button>
                  
                  <div 
                    className="flex-1 cursor-pointer" 
                    onClick={() => onEditTodo(todo)}
                  >
                    <div className="flex items-center justify-between">
                        <p className={`text-sm font-medium ${todo.isCompleted ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                            {todo.content}
                        </p>
                    </div>
                    
                    {todo.remarks && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2 font-light">
                        {todo.remarks}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                        {/* Deadline Indicator */}
                        {todo.deadline && (
                            <div className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md border ${
                                overdue 
                                ? 'bg-red-50 text-red-500 border-red-100' 
                                : 'bg-gray-50 text-gray-500 border-gray-100'
                            }`}>
                                <CalendarClock size={10} />
                                <span>{new Date(todo.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                {overdue && <span className="font-bold">!</span>}
                            </div>
                        )}

                        {/* Subtasks Indicator */}
                        {subTaskCount > 0 && (
                            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded-md">
                                <ListTodo size={10} />
                                <span>{completedSubTasks}/{subTaskCount}</span>
                            </div>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                      onClick={() => onEditTodo(todo)}
                      className="p-1 text-gray-400 hover:text-pink-600 transition-colors"
                      >
                      <Edit2 size={14} />
                      </button>
                      <button 
                      onClick={() => onDeleteTodo(todo.id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                      <Trash2 size={14} />
                      </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
