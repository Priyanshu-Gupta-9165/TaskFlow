const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

// @desc    Get comments for a task
// @route   GET /api/comments/:taskId
exports.getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ taskId: req.params.taskId })
            .populate('userId', 'name email')
            .sort({ createdAt: 1 });

        res.json(comments);
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create comment
// @route   POST /api/comments
exports.createComment = async (req, res) => {
    try {
        const { taskId, text } = req.body;

        if (!taskId || !text) {
            return res.status(400).json({ message: 'Task ID and text are required' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const comment = await Comment.create({
            taskId,
            userId: req.user._id,
            text
        });

        const populated = await Comment.findById(comment._id)
            .populate('userId', 'name email');

        // Notify task assignee about new comment (if different from commenter)
        if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
            await Notification.create({
                userId: task.assignedTo,
                message: `${req.user.name} commented on "${task.title}"`,
                type: 'comment_added',
                relatedTask: taskId,
                relatedProject: task.projectId
            });
        }

        // Also notify task creator if different from both commenter and assignee
        if (task.createdBy.toString() !== req.user._id.toString() &&
            (!task.assignedTo || task.createdBy.toString() !== task.assignedTo.toString())) {
            await Notification.create({
                userId: task.createdBy,
                message: `${req.user.name} commented on "${task.title}"`,
                type: 'comment_added',
                relatedTask: taskId,
                relatedProject: task.projectId
            });
        }

        res.status(201).json(populated);
    } catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
