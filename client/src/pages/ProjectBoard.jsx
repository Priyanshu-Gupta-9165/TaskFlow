import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useAuth } from '../context/AuthContext';
import { getProject } from '../services/projectService';
import { getTasks, createTask, updateTask, deleteTask, reorderTasks } from '../services/taskService';
import { connectSocket, getSocket, disconnectSocket } from '../socket/socket';
import toast from 'react-hot-toast';
import TaskDetailPanel from '../components/TaskDetailPanel';
import NotificationDropdown from '../components/NotificationDropdown';
import {
    HiOutlineArrowLeft, HiOutlinePlus, HiOutlineUserGroup, HiOutlineLogout,
    HiOutlineClipboardList, HiOutlineClock, HiOutlineFlag, HiOutlineUser,
    HiOutlineDotsVertical, HiOutlineTrash, HiOutlinePencil, HiOutlineKey
} from 'react-icons/hi';
import { format } from 'date-fns';

const COLUMNS = [
    { id: 'todo', title: 'To Do', color: 'bg-surface-400', lightColor: 'bg-surface-100', icon: '📋' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-primary-500', lightColor: 'bg-primary-50', icon: '🔄' },
    { id: 'done', title: 'Done', color: 'bg-success-500', lightColor: 'bg-green-50', icon: '✅' }
];

const PRIORITY_CONFIG = {
    low: { color: 'text-success-500 bg-green-50', label: 'Low' },
    medium: { color: 'text-warning-500 bg-amber-50', label: 'Medium' },
    high: { color: 'text-danger-500 bg-red-50', label: 'High' }
};

const ProjectBoard = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { user, token, logout } = useAuth();

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(null); // column id
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [showMembers, setShowMembers] = useState(false);

    // Fetch project and tasks
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [projRes, tasksRes] = await Promise.all([
                    getProject(projectId),
                    getTasks(projectId)
                ]);
                setProject(projRes.data);
                setTasks(tasksRes.data);
            } catch (err) {
                toast.error('Failed to load project');
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [projectId]);

    // Socket.io setup
    useEffect(() => {
        if (!token) return;
        const socket = connectSocket(token);

        socket.emit('join-project', projectId);

        socket.on('task-created', (task) => {
            setTasks(prev => [...prev, task]);
        });

        socket.on('task-updated', (updatedTask) => {
            setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
            setSelectedTask(prev => prev?._id === updatedTask._id ? updatedTask : prev);
        });

        socket.on('task-deleted', (taskId) => {
            setTasks(prev => prev.filter(t => t._id !== taskId));
            setSelectedTask(prev => prev?._id === taskId ? null : prev);
        });

        socket.on('tasks-reordered', (reorderedTasks) => {
            setTasks(prev => {
                const taskMap = new Map(prev.map(t => [t._id, t]));
                reorderedTasks.forEach(rt => {
                    if (taskMap.has(rt._id)) {
                        const existing = taskMap.get(rt._id);
                        taskMap.set(rt._id, { ...existing, status: rt.status, position: rt.position });
                    }
                });
                return Array.from(taskMap.values());
            });
        });

        return () => {
            socket.emit('leave-project', projectId);
            socket.off('task-created');
            socket.off('task-updated');
            socket.off('task-deleted');
            socket.off('tasks-reordered');
        };
    }, [projectId, token]);

    const getColumnTasks = useCallback((columnId) => {
        return tasks
            .filter(t => t.status === columnId)
            .sort((a, b) => a.position - b.position);
    }, [tasks]);

    // Drag and drop handler
    const onDragEnd = async (result) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;
        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        const sourceCol = source.droppableId;
        const destCol = destination.droppableId;

        // Create new task array
        let newTasks = [...tasks];
        const taskIndex = newTasks.findIndex(t => t._id === draggableId);
        if (taskIndex === -1) return;

        const movedTask = { ...newTasks[taskIndex], status: destCol };
        newTasks.splice(taskIndex, 1);

        // Get destination column tasks
        const destTasks = newTasks
            .filter(t => t.status === destCol)
            .sort((a, b) => a.position - b.position);

        // Insert at destination index
        destTasks.splice(destination.index, 0, movedTask);

        // Update positions
        const updatedPositions = destTasks.map((t, i) => ({
            _id: t._id,
            status: destCol,
            position: i
        }));

        // If source column is different, also reorder source
        if (sourceCol !== destCol) {
            const sourceTasks = newTasks
                .filter(t => t.status === sourceCol)
                .sort((a, b) => a.position - b.position);
            sourceTasks.forEach((t, i) => {
                updatedPositions.push({ _id: t._id, status: sourceCol, position: i });
            });
        }

        // Optimistic update
        const finalTasks = newTasks.map(t => {
            const updated = updatedPositions.find(u => u._id === t._id);
            return updated ? { ...t, ...updated } : t;
        });
        const updatedMovedTask = { ...movedTask, position: destination.index };
        finalTasks.push(updatedMovedTask);

        setTasks(finalTasks);

        // Persist to server
        try {
            await reorderTasks(updatedPositions);
            const socket = getSocket();
            if (socket) {
                socket.emit('tasks-reordered', { projectId, tasks: updatedPositions });
            }
        } catch (err) {
            toast.error('Failed to reorder tasks');
        }
    };

    // Quick create task
    const handleQuickCreate = async (columnId) => {
        if (!newTaskTitle.trim()) return;
        try {
            const { data } = await createTask({
                title: newTaskTitle.trim(),
                status: columnId,
                projectId
            });
            setTasks(prev => [...prev, data]);
            setNewTaskTitle('');
            setShowCreateForm(null);

            const socket = getSocket();
            if (socket) {
                socket.emit('task-created', { projectId, task: data });
            }
            toast.success('Task created');
        } catch (err) {
            toast.error('Failed to create task');
        }
    };

    // Delete task
    const handleDeleteTask = async (taskId) => {
        try {
            await deleteTask(taskId);
            setTasks(prev => prev.filter(t => t._id !== taskId));
            setSelectedTask(null);

            const socket = getSocket();
            if (socket) {
                socket.emit('task-deleted', { projectId, taskId });
            }
            toast.success('Task deleted');
        } catch (err) {
            toast.error('Failed to delete task');
        }
    };

    // Update task
    const handleUpdateTask = async (taskId, updates) => {
        try {
            const { data } = await updateTask(taskId, updates);
            setTasks(prev => prev.map(t => t._id === taskId ? data : t));
            setSelectedTask(data);

            const socket = getSocket();
            if (socket) {
                socket.emit('task-updated', { projectId, task: data });
            }
        } catch (err) {
            toast.error('Failed to update task');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-surface-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                    <p className="text-surface-500 font-medium">Loading project...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-surface-50">
            {/* Top Navbar */}
            <nav className="bg-white border-b border-surface-200 px-4 sm:px-6 h-14 flex items-center justify-between shrink-0 z-40">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/dashboard')} className="p-2 text-surface-500 hover:text-surface-700 hover:bg-surface-100 rounded-lg transition-colors">
                        <HiOutlineArrowLeft className="text-xl" />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-accent-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-sm">T</span>
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-surface-900 leading-tight">{project?.name}</h1>
                            <p className="text-xs text-surface-400">{project?.members?.length} member{project?.members?.length !== 1 ? 's' : ''}</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Members button */}
                    <button
                        onClick={() => setShowMembers(!showMembers)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-surface-600 hover:bg-surface-100 rounded-lg transition-colors text-sm"
                    >
                        <HiOutlineUserGroup />
                        <span className="hidden sm:block">Members</span>
                    </button>
                    {/* Notifications */}
                    <NotificationDropdown />
                    {/* Logout */}
                    <button
                        onClick={() => { logout(); navigate('/login'); }}
                        className="p-2 text-surface-400 hover:text-danger-500 hover:bg-danger-400/10 rounded-lg transition-colors"
                    >
                        <HiOutlineLogout className="text-lg" />
                    </button>
                </div>
            </nav>

            {/* Members panel */}
            {showMembers && (
                <div className="bg-white border-b border-surface-200 px-6 py-3 animate-slide-in">
                    <div className="flex items-center gap-4 flex-wrap">
                        <span className="text-sm font-medium text-surface-600">Team:</span>
                        {project?.members?.map(m => (
                            <div key={m.user._id} className="flex items-center gap-2 px-3 py-1.5 bg-surface-50 rounded-full">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold">
                                    {m.user.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm text-surface-700">{m.user.name}</span>
                                <span className="text-xs text-surface-400 bg-surface-200 px-1.5 py-0.5 rounded">{m.role}</span>
                            </div>
                        ))}
                        <div className="flex items-center gap-2 text-xs text-surface-400 ml-auto">
                            <HiOutlineKey />
                            <span className="font-mono">{project?.inviteCode}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Kanban Board */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden">
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-5 p-5 h-full min-w-max">
                        {COLUMNS.map(column => {
                            const columnTasks = getColumnTasks(column.id);
                            return (
                                <div key={column.id} className="w-80 flex flex-col bg-surface-100/80 rounded-2xl shrink-0" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
                                    {/* Column Header */}
                                    <div className="p-4 pb-2 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg">{column.icon}</span>
                                            <h3 className="font-bold text-surface-800 text-sm">{column.title}</h3>
                                            <span className="px-2 py-0.5 bg-surface-200 text-surface-600 rounded-full text-xs font-semibold">
                                                {columnTasks.length}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => { setShowCreateForm(column.id); setNewTaskTitle(''); }}
                                            className="p-1.5 text-surface-400 hover:text-primary-600 hover:bg-white rounded-lg transition-colors"
                                        >
                                            <HiOutlinePlus />
                                        </button>
                                    </div>

                                    {/* Quick Create Form */}
                                    {showCreateForm === column.id && (
                                        <div className="px-3 pb-2 animate-fade-in">
                                            <div className="bg-white rounded-xl p-3 shadow-sm border border-surface-200">
                                                <input
                                                    type="text"
                                                    value={newTaskTitle}
                                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                                    onKeyDown={(e) => { if (e.key === 'Enter') handleQuickCreate(column.id); if (e.key === 'Escape') setShowCreateForm(null); }}
                                                    className="w-full px-3 py-2 text-sm rounded-lg border border-surface-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-surface-800"
                                                    placeholder="Task title..."
                                                    autoFocus
                                                />
                                                <div className="flex gap-2 mt-2">
                                                    <button onClick={() => handleQuickCreate(column.id)} className="flex-1 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-semibold hover:bg-primary-700 transition-colors">Add</button>
                                                    <button onClick={() => setShowCreateForm(null)} className="flex-1 py-1.5 border border-surface-200 text-surface-600 rounded-lg text-xs font-medium hover:bg-surface-50 transition-colors">Cancel</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Tasks List */}
                                    <Droppable droppableId={column.id}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.droppableProps}
                                                className={`flex-1 overflow-y-auto px-3 pb-3 space-y-2 min-h-[60px] transition-colors rounded-b-2xl ${snapshot.isDraggingOver ? 'bg-primary-50/50' : ''
                                                    }`}
                                            >
                                                {columnTasks.map((task, index) => (
                                                    <Draggable key={task._id} draggableId={task._id} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                onClick={() => setSelectedTask(task)}
                                                                className={`bg-white rounded-xl p-3.5 border border-surface-200 cursor-pointer group transition-all duration-200 ${snapshot.isDragging
                                                                        ? 'shadow-xl shadow-primary-500/20 rotate-2 scale-105'
                                                                        : 'hover:shadow-md hover:border-primary-200'
                                                                    } ${selectedTask?._id === task._id ? 'ring-2 ring-primary-500 border-primary-300' : ''}`}
                                                            >
                                                                {/* Priority badge */}
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${PRIORITY_CONFIG[task.priority]?.color}`}>
                                                                        <HiOutlineFlag className="text-xs" />
                                                                        {PRIORITY_CONFIG[task.priority]?.label}
                                                                    </span>
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); handleDeleteTask(task._id); }}
                                                                        className="opacity-0 group-hover:opacity-100 p-1 text-surface-400 hover:text-danger-500 rounded transition-all"
                                                                    >
                                                                        <HiOutlineTrash className="text-sm" />
                                                                    </button>
                                                                </div>

                                                                {/* Title */}
                                                                <h4 className="font-semibold text-surface-800 text-sm leading-snug mb-2">{task.title}</h4>

                                                                {/* Meta info */}
                                                                <div className="flex items-center justify-between mt-2">
                                                                    <div className="flex items-center gap-2">
                                                                        {task.dueDate && (
                                                                            <span className="flex items-center gap-1 text-xs text-surface-400">
                                                                                <HiOutlineClock />
                                                                                {format(new Date(task.dueDate), 'MMM d')}
                                                                            </span>
                                                                        )}
                                                                        {task.subtasks?.length > 0 && (
                                                                            <span className="flex items-center gap-1 text-xs text-surface-400">
                                                                                <HiOutlineClipboardList />
                                                                                {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    {task.assignedTo && (
                                                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold" title={task.assignedTo.name}>
                                                                            {task.assignedTo.name?.charAt(0).toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </div>
                            );
                        })}
                    </div>
                </DragDropContext>
            </div>

            {/* Task Detail Panel */}
            {selectedTask && (
                <TaskDetailPanel
                    task={selectedTask}
                    project={project}
                    onClose={() => setSelectedTask(null)}
                    onUpdate={handleUpdateTask}
                    onDelete={handleDeleteTask}
                />
            )}
        </div>
    );
};

export default ProjectBoard;
