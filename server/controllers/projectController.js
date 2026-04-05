const Project = require('../models/Project');
const Task = require('../models/Task');
const { v4: uuidv4 } = require('uuid');

// @desc    Get all projects for the current user
// @route   GET /api/projects
exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            'members.user': req.user._id
        })
            .populate('members.user', 'name email')
            .populate('createdBy', 'name email')
            .sort({ updatedAt: -1 });

        res.json(projects);
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
exports.getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('members.user', 'name email')
            .populate('createdBy', 'name email');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is a member
        const isMember = project.members.some(
            m => m.user._id.toString() === req.user._id.toString()
        );
        if (!isMember) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(project);
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create project
// @route   POST /api/projects
exports.createProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Project name is required' });
        }

        const project = await Project.create({
            name,
            description: description || '',
            inviteCode: uuidv4().slice(0, 8).toUpperCase(),
            createdBy: req.user._id,
            members: [{ user: req.user._id, role: 'admin' }]
        });

        const populated = await Project.findById(project._id)
            .populate('members.user', 'name email')
            .populate('createdBy', 'name email');

        res.status(201).json(populated);
    } catch (error) {
        console.error('Create project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
exports.updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is admin
        const member = project.members.find(
            m => m.user.toString() === req.user._id.toString()
        );
        if (!member || member.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can update the project' });
        }

        const { name, description } = req.body;
        if (name) project.name = name;
        if (description !== undefined) project.description = description;

        await project.save();

        const populated = await Project.findById(project._id)
            .populate('members.user', 'name email')
            .populate('createdBy', 'name email');

        res.json(populated);
    } catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is admin
        const member = project.members.find(
            m => m.user.toString() === req.user._id.toString()
        );
        if (!member || member.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can delete the project' });
        }

        // Delete all tasks in the project
        await Task.deleteMany({ projectId: project._id });
        await Project.findByIdAndDelete(project._id);

        res.json({ message: 'Project deleted' });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Join project via invite code
// @route   POST /api/projects/join
exports.joinProject = async (req, res) => {
    try {
        const { inviteCode } = req.body;

        if (!inviteCode) {
            return res.status(400).json({ message: 'Invite code is required' });
        }

        const project = await Project.findOne({ inviteCode: inviteCode.toUpperCase() });
        if (!project) {
            return res.status(404).json({ message: 'Invalid invite code' });
        }

        // Check if already a member
        const isMember = project.members.some(
            m => m.user.toString() === req.user._id.toString()
        );
        if (isMember) {
            return res.status(400).json({ message: 'You are already a member of this project' });
        }

        project.members.push({ user: req.user._id, role: 'member' });
        await project.save();

        const populated = await Project.findById(project._id)
            .populate('members.user', 'name email')
            .populate('createdBy', 'name email');

        res.json(populated);
    } catch (error) {
        console.error('Join project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
exports.removeMember = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const member = project.members.find(
            m => m.user.toString() === req.user._id.toString()
        );
        if (!member || member.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can remove members' });
        }

        project.members = project.members.filter(
            m => m.user.toString() !== req.params.userId
        );
        await project.save();

        const populated = await Project.findById(project._id)
            .populate('members.user', 'name email')
            .populate('createdBy', 'name email');

        res.json(populated);
    } catch (error) {
        console.error('Remove member error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
