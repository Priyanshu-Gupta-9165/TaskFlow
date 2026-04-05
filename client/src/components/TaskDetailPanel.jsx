import { useState, useEffect, useRef } from 'react';
import { getComments, createComment } from '../services/commentService';
import { getSocket } from '../socket/socket';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
    HiOutlineX, HiOutlineTrash, HiOutlineFlag, HiOutlineClock, HiOutlineUser,
    HiOutlineChat, HiOutlineClipboardList, HiOutlineCalendar, HiOutlinePencil,
    HiOutlineCheckCircle
} from 'react-icons/hi';

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low', color: 'text-success-500 bg-green-50 border-success-400' },
    { value: 'medium', label: 'Medium', color: 'text-warning-500 bg-amber-50 border-warning-400' },
    { value: 'high', label: 'High', color: 'text-danger-500 bg-red-50 border-danger-400' }
];

const STATUS_OPTIONS = [
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' }
];

const TaskDetailPanel = ({ task, project, onClose, onUpdate, onDelete }) => {
    const { user } = useAuth();
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [editing, setEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        status: task.status,
        assignedTo: task.assignedTo?._id || '',
        dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
        subtasks: task.subtasks || []
    });
    const [newSubtask, setNewSubtask] = useState('');
    const commentsEndRef = useRef(null);

    // Update edit form when task changes (e.g., from real-time updates)
    useEffect(() => {
        setEditForm({
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            status: task.status,
            assignedTo: task.assignedTo?._id || '',
            dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
            subtasks: task.subtasks || []
        });
    }, [task]);

    // Fetch comments
    useEffect(() => {
        const fetchComments = async () => {
            try {
                const { data } = await getComments(task._id);
                setComments(data);
            } catch (err) {
                console.error('Failed to fetch comments');
            }
        };
        fetchComments();
    }, [task._id]);

    // Listen for real-time comments
    useEffect(() => {
        const socket = getSocket();
        if (!socket) return;

        const handleCommentAdded = (comment) => {
            if (comment.taskId === task._id) {
                setComments(prev => [...prev, comment]);
            }
        };

        socket.on('comment-added', handleCommentAdded);
        return () => socket.off('comment-added', handleCommentAdded);
    }, [task._id]);

    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comments]);

    const handleSave = () => {
        const updates = {
            title: editForm.title,
            description: editForm.description,
            priority: editForm.priority,
            status: editForm.status,
            assignedTo: editForm.assignedTo || null,
            dueDate: editForm.dueDate || null,
            subtasks: editForm.subtasks
        };
        onUpdate(task._id, updates);
        setEditing(false);
        toast.success('Task updated');
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            const { data } = await createComment({ taskId: task._id, text: newComment.trim() });
            setComments(prev => [...prev, data]);
            setNewComment('');

            const socket = getSocket();
            if (socket) {
                socket.emit('comment-added', {
                    projectId: project._id,
                    comment: { ...data, taskId: task._id }
                });
            }
        } catch (err) {
            toast.error('Failed to add comment');
        }
    };

    const toggleSubtask = (index) => {
        const updated = [...editForm.subtasks];
        updated[index] = { ...updated[index], completed: !updated[index].completed };
        setEditForm({ ...editForm, subtasks: updated });
        onUpdate(task._id, { subtasks: updated });
    };

    const addSubtask = () => {
        if (!newSubtask.trim()) return;
        const updated = [...editForm.subtasks, { text: newSubtask.trim(), completed: false }];
        setEditForm({ ...editForm, subtasks: updated });
        setNewSubtask('');
        onUpdate(task._id, { subtasks: updated });
    };

    const removeSubtask = (index) => {
        const updated = editForm.subtasks.filter((_, i) => i !== index);
        setEditForm({ ...editForm, subtasks: updated });
        onUpdate(task._id, { subtasks: updated });
    };

    const priorityConfig = PRIORITY_OPTIONS.find(p => p.value === task.priority);

    return (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

            {/* Panel */}
            <div
                className="relative w-full max-w-lg bg-white h-full shadow-2xl overflow-y-auto animate-slide-in"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-surface-200 px-6 py-4 flex items-center justify-between z-10">
                    <h2 className="text-lg font-bold text-surface-900 truncate pr-4">Task Details</h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setEditing(!editing)}
                            className={`p-2 rounded-lg transition-colors ${editing ? 'text-primary-600 bg-primary-50' : 'text-surface-400 hover:text-surface-600 hover:bg-surface-100'}`}
                        >
                            <HiOutlinePencil />
                        </button>
                        <button
                            onClick={() => onDelete(task._id)}
                            className="p-2 text-surface-400 hover:text-danger-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            <HiOutlineTrash />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 text-surface-400 hover:text-surface-600 hover:bg-surface-100 rounded-lg transition-colors"
                        >
                            <HiOutlineX className="text-xl" />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Title */}
                    {editing ? (
                        <input
                            type="text"
                            value={editForm.title}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            className="w-full text-xl font-bold text-surface-900 border border-surface-200 rounded-xl px-4 py-2 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                        />
                    ) : (
                        <h3 className="text-xl font-bold text-surface-900">{task.title}</h3>
                    )}

                    {/* Status & Priority Row */}
                    <div className="flex gap-3">
                        {editing ? (
                            <>
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                    className="flex-1 px-3 py-2 rounded-xl border border-surface-200 text-sm focus:border-primary-500 outline-none bg-white"
                                >
                                    {STATUS_OPTIONS.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                                <select
                                    value={editForm.priority}
                                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                                    className="flex-1 px-3 py-2 rounded-xl border border-surface-200 text-sm focus:border-primary-500 outline-none bg-white"
                                >
                                    {PRIORITY_OPTIONS.map(p => (
                                        <option key={p.value} value={p.value}>{p.label}</option>
                                    ))}
                                </select>
                            </>
                        ) : (
                            <>
                                <span className="px-3 py-1.5 bg-surface-100 text-surface-700 rounded-lg text-sm font-medium">
                                    {STATUS_OPTIONS.find(s => s.value === task.status)?.label}
                                </span>
                                <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold ${priorityConfig?.color}`}>
                                    <HiOutlineFlag className="text-xs" />
                                    {priorityConfig?.label}
                                </span>
                            </>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-surface-600 mb-2">
                            <HiOutlineClipboardList /> Description
                        </label>
                        {editing ? (
                            <textarea
                                value={editForm.description}
                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-surface-800 resize-none text-sm"
                                rows={4}
                                placeholder="Add a description..."
                            />
                        ) : (
                            <p className="text-sm text-surface-600 leading-relaxed bg-surface-50 rounded-xl p-4 min-h-[60px]">
                                {task.description || 'No description'}
                            </p>
                        )}
                    </div>

                    {/* Assigned To & Due Date */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-surface-600 mb-2">
                                <HiOutlineUser /> Assigned To
                            </label>
                            {editing ? (
                                <select
                                    value={editForm.assignedTo}
                                    onChange={(e) => setEditForm({ ...editForm, assignedTo: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-surface-200 text-sm focus:border-primary-500 outline-none bg-white"
                                >
                                    <option value="">Unassigned</option>
                                    {project?.members?.map(m => (
                                        <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                                    ))}
                                </select>
                            ) : (
                                <div className="flex items-center gap-2 bg-surface-50 rounded-xl p-3">
                                    {task.assignedTo ? (
                                        <>
                                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold">
                                                {task.assignedTo.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-sm text-surface-700">{task.assignedTo.name}</span>
                                        </>
                                    ) : (
                                        <span className="text-sm text-surface-400">Unassigned</span>
                                    )}
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="flex items-center gap-2 text-sm font-semibold text-surface-600 mb-2">
                                <HiOutlineCalendar /> Due Date
                            </label>
                            {editing ? (
                                <input
                                    type="date"
                                    value={editForm.dueDate}
                                    onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-surface-200 text-sm focus:border-primary-500 outline-none bg-white"
                                />
                            ) : (
                                <div className="bg-surface-50 rounded-xl p-3">
                                    <span className="text-sm text-surface-600">
                                        {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : 'No due date'}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Save button when editing */}
                    {editing && (
                        <div className="flex gap-3">
                            <button
                                onClick={() => setEditing(false)}
                                className="flex-1 py-2.5 border border-surface-300 text-surface-700 rounded-xl font-medium hover:bg-surface-100 transition-colors text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex-1 py-2.5 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all text-sm"
                            >
                                Save Changes
                            </button>
                        </div>
                    )}

                    {/* Subtasks */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-surface-600 mb-3">
                            <HiOutlineCheckCircle /> Subtasks
                            {editForm.subtasks.length > 0 && (
                                <span className="text-xs text-surface-400">
                                    ({editForm.subtasks.filter(s => s.completed).length}/{editForm.subtasks.length})
                                </span>
                            )}
                        </label>
                        {/* Progress bar */}
                        {editForm.subtasks.length > 0 && (
                            <div className="w-full h-1.5 bg-surface-200 rounded-full mb-3 overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary-500 to-success-500 rounded-full transition-all duration-300"
                                    style={{ width: `${(editForm.subtasks.filter(s => s.completed).length / editForm.subtasks.length) * 100}%` }}
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            {editForm.subtasks.map((subtask, index) => (
                                <div key={index} className="flex items-center gap-3 group">
                                    <input
                                        type="checkbox"
                                        checked={subtask.completed}
                                        onChange={() => toggleSubtask(index)}
                                        className="w-4.5 h-4.5 rounded-md border-surface-300 text-primary-600 focus:ring-primary-500/20 cursor-pointer accent-primary-600"
                                    />
                                    <span className={`flex-1 text-sm ${subtask.completed ? 'line-through text-surface-400' : 'text-surface-700'}`}>
                                        {subtask.text}
                                    </span>
                                    <button
                                        onClick={() => removeSubtask(index)}
                                        className="opacity-0 group-hover:opacity-100 p-1 text-surface-400 hover:text-danger-500 transition-all"
                                    >
                                        <HiOutlineX className="text-sm" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {/* Add subtask */}
                        <div className="flex gap-2 mt-3">
                            <input
                                type="text"
                                value={newSubtask}
                                onChange={(e) => setNewSubtask(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') addSubtask(); }}
                                className="flex-1 px-3 py-2 text-sm rounded-lg border border-surface-200 focus:border-primary-500 outline-none"
                                placeholder="Add subtask..."
                            />
                            <button
                                onClick={addSubtask}
                                className="px-3 py-2 bg-surface-100 text-surface-600 rounded-lg text-sm font-medium hover:bg-surface-200 transition-colors"
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Comments Section */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-surface-600 mb-3">
                            <HiOutlineChat /> Comments ({comments.length})
                        </label>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {comments.length === 0 ? (
                                <p className="text-sm text-surface-400 text-center py-4">No comments yet</p>
                            ) : (
                                comments.map((comment) => (
                                    <div key={comment._id} className="flex gap-3 animate-fade-in">
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                            {comment.userId?.name?.charAt(0).toUpperCase() || '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold text-surface-800">{comment.userId?.name || 'Unknown'}</span>
                                                <span className="text-xs text-surface-400">{format(new Date(comment.createdAt), 'MMM d, h:mm a')}</span>
                                            </div>
                                            <p className="text-sm text-surface-600 mt-0.5">{comment.text}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={commentsEndRef} />
                        </div>

                        {/* Add comment */}
                        <div className="flex gap-2 mt-4">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') handleAddComment(); }}
                                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-surface-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                                placeholder="Write a comment..."
                            />
                            <button
                                onClick={handleAddComment}
                                disabled={!newComment.trim()}
                                className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailPanel;
