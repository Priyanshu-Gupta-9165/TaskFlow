const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// @desc    Get all tasks for a project
// @route   GET /api/tasks/:projectId
exports.getTasks = async (req, res) => {
    try {
        const { projectId } = req.params;

        // Verify user is a member of the project
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const isMember = project.members.some(
            m => m.user.toString() === req.user._id.toString()
        );
        if (!isMember) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const tasks = await Task.find({ projectId })
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email')
            .sort({ position: 1 });

        res.json(tasks);
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create task
// @route   POST /api/tasks
exports.createTask = async (req, res) => {
    try {
        const { title, description, status, priority, assignedTo, dueDate, projectId, subtasks } = req.body;

        if (!title || !projectId) {
            return res.status(400).json({ message: 'Title and projectId are required' });
        }

        // Get the max position for the status column
        const maxPosTask = await Task.findOne({ projectId, status: status || 'todo' })
            .sort({ position: -1 });
        const position = maxPosTask ? maxPosTask.position + 1 : 0;

        const task = await Task.create({
            title,
            description: description || '',
            status: status || 'todo',
            priority: priority || 'medium',
            assignedTo: assignedTo || null,
            dueDate: dueDate || null,
            projectId,
            createdBy: req.user._id,
            position,
            subtasks: subtasks || []
        });

        const populated = await Task.findById(task._id)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email');

        // Create notification if assigned to someone
        if (assignedTo && assignedTo !== req.user._id.toString()) {
            await Notification.create({
                userId: assignedTo,
                message: `You were assigned to task "${title}"`,
                type: 'task_assigned',
                relatedTask: task._id,
                relatedProject: projectId
            });
        }

        res.status(201).json(populated);
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const { title, description, status, priority, assignedTo, dueDate, position, subtasks } = req.body;

        // Track if assignment changed for notification
        const prevAssignedTo = task.assignedTo?.toString();

        if (title !== undefined && title !== '') task.title = title;
        if (description !== undefined) task.description = description;
        if (status !== undefined && status !== '') task.status = status;
        if (priority !== undefined && priority !== '') task.priority = priority;
        if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
        if (dueDate !== undefined) task.dueDate = dueDate || null;
        if (position !== undefined) task.position = position;
        if (subtasks !== undefined) task.subtasks = subtasks;

        await task.save();

        const populated = await Task.findById(task._id)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email');

        // Notification for new assignment
        if (assignedTo && assignedTo !== prevAssignedTo && assignedTo !== req.user._id.toString()) {
            await Notification.create({
                userId: assignedTo,
                message: `You were assigned to task "${task.title}"`,
                type: 'task_assigned',
                relatedTask: task._id,
                relatedProject: task.projectId
            });
        }

        res.json(populated);
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update task positions (for drag & drop)
// @route   PUT /api/tasks/reorder
exports.reorderTasks = async (req, res) => {
    try {
        const { tasks } = req.body; // Array of { _id, status, position }

        if (!tasks || !Array.isArray(tasks)) {
            return res.status(400).json({ message: 'Tasks array is required' });
        }

        const bulkOps = tasks.map(t => ({
            updateOne: {
                filter: { _id: t._id },
                update: { $set: { status: t.status, position: t.position } }
            }
        }));

        await Task.bulkWrite(bulkOps);

        res.json({ message: 'Tasks reordered' });
    } catch (error) {
        console.error('Reorder tasks error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.json({ message: 'Task deleted', taskId: req.params.id });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
