const jwt = require('jsonwebtoken');

module.exports = (io) => {
    // Authenticate socket connections
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (!token) {
            return next(new Error('Authentication error'));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.userId}`);

        // Join a project room
        socket.on('join-project', (projectId) => {
            socket.join(`project:${projectId}`);
            console.log(`User ${socket.userId} joined project ${projectId}`);
        });

        // Leave a project room
        socket.on('leave-project', (projectId) => {
            socket.leave(`project:${projectId}`);
            console.log(`User ${socket.userId} left project ${projectId}`);
        });

        // Task created
        socket.on('task-created', (data) => {
            socket.to(`project:${data.projectId}`).emit('task-created', data.task);
        });

        // Task updated
        socket.on('task-updated', (data) => {
            socket.to(`project:${data.projectId}`).emit('task-updated', data.task);
        });

        // Task deleted
        socket.on('task-deleted', (data) => {
            socket.to(`project:${data.projectId}`).emit('task-deleted', data.taskId);
        });

        // Tasks reordered (drag & drop)
        socket.on('tasks-reordered', (data) => {
            socket.to(`project:${data.projectId}`).emit('tasks-reordered', data.tasks);
        });

        // Comment added
        socket.on('comment-added', (data) => {
            socket.to(`project:${data.projectId}`).emit('comment-added', data.comment);
        });

        // Notification
        socket.on('send-notification', (data) => {
            // Send to specific user
            const rooms = io.sockets.adapter.rooms;
            for (const [socketId, s] of io.sockets.sockets) {
                if (s.userId === data.userId) {
                    s.emit('notification', data.notification);
                }
            }
        });

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.userId}`);
        });
    });
};
