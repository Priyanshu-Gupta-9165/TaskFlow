import { useState, useEffect, useRef } from 'react';
import { getNotifications, markAsRead, markAllAsRead } from '../services/notificationService';
import { getSocket } from '../socket/socket';
import { format } from 'date-fns';
import { HiOutlineBell, HiOutlineCheck, HiOutlineCheckCircle } from 'react-icons/hi';

const NOTIF_ICONS = {
    task_assigned: '📋',
    comment_added: '💬',
    task_updated: '✏️',
    project_invite: '🤝'
};

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        fetchNotifications();
    }, []);

    // Listen for real-time notifications
    useEffect(() => {
        const socket = getSocket();
        if (!socket) return;

        const handleNotification = (notification) => {
            setNotifications(prev => [notification, ...prev]);
        };

        socket.on('notification', handleNotification);
        return () => socket.off('notification', handleNotification);
    }, []);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            const { data } = await getNotifications();
            setNotifications(data);
        } catch (err) {
            console.error('Failed to fetch notifications');
        }
    };

    const handleMarkRead = async (id) => {
        try {
            await markAsRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (err) {
            console.error('Failed to mark as read');
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } catch (err) {
            console.error('Failed to mark all as read');
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-surface-500 hover:text-surface-700 hover:bg-surface-100 rounded-lg transition-colors"
            >
                <HiOutlineBell className="text-xl" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-surface-200 overflow-hidden z-50 animate-scale-in">
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-surface-200 flex items-center justify-between">
                        <h4 className="font-bold text-surface-900 text-sm">Notifications</h4>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
                            >
                                <HiOutlineCheckCircle /> Mark all read
                            </button>
                        )}
                    </div>

                    {/* Notification list */}
                    <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="text-center py-8">
                                <HiOutlineBell className="text-3xl text-surface-300 mx-auto mb-2" />
                                <p className="text-sm text-surface-400">No notifications</p>
                            </div>
                        ) : (
                            notifications.slice(0, 20).map((notif) => (
                                <div
                                    key={notif._id}
                                    onClick={() => !notif.read && handleMarkRead(notif._id)}
                                    className={`px-4 py-3 border-b border-surface-100 cursor-pointer transition-colors hover:bg-surface-50 ${!notif.read ? 'bg-primary-50/50' : ''
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-lg mt-0.5">{NOTIF_ICONS[notif.type] || '🔔'}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm ${!notif.read ? 'text-surface-900 font-medium' : 'text-surface-600'}`}>
                                                {notif.message}
                                            </p>
                                            <p className="text-xs text-surface-400 mt-1">
                                                {format(new Date(notif.createdAt), 'MMM d, h:mm a')}
                                            </p>
                                        </div>
                                        {!notif.read && (
                                            <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 shrink-0" />
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
