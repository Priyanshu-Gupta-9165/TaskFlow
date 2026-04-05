import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProjects, createProject, joinProject, deleteProject } from '../services/projectService';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineUserGroup, HiOutlineClipboardList, HiOutlineTrash, HiOutlineLogout, HiOutlineKey, HiOutlineFolder, HiOutlineClock } from 'react-icons/hi';
import { format } from 'date-fns';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [showJoin, setShowJoin] = useState(false);
    const [createForm, setCreateForm] = useState({ name: '', description: '' });
    const [joinCode, setJoinCode] = useState('');

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await getProjects();
            setProjects(data);
        } catch (err) {
            toast.error('Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!createForm.name.trim()) return toast.error('Project name is required');
        try {
            const { data } = await createProject(createForm);
            setProjects([data, ...projects]);
            setShowCreate(false);
            setCreateForm({ name: '', description: '' });
            toast.success('Project created!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create project');
        }
    };

    const handleJoin = async (e) => {
        e.preventDefault();
        if (!joinCode.trim()) return toast.error('Invite code is required');
        try {
            const { data } = await joinProject(joinCode);
            setProjects([data, ...projects]);
            setShowJoin(false);
            setJoinCode('');
            toast.success('Joined project!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to join project');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this project?')) return;
        try {
            await deleteProject(id);
            setProjects(projects.filter(p => p._id !== id));
            toast.success('Project deleted');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete project');
        }
    };

    const getProjectColor = (index) => {
        const colors = [
            'from-primary-500 to-primary-700',
            'from-accent-500 to-accent-700',
            'from-success-400 to-success-500',
            'from-warning-400 to-warning-500',
            'from-danger-400 to-danger-500',
            'from-primary-400 to-accent-500'
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="min-h-screen bg-surface-50">
            {/* Top Navbar */}
            <nav className="bg-white border-b border-surface-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-accent-600 rounded-xl flex items-center justify-center">
                                <span className="text-white text-lg font-bold">T</span>
                            </div>
                            <h1 className="text-xl font-bold text-surface-900">TaskFlow</h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm font-medium text-surface-700 hidden sm:block">{user?.name}</span>
                            </div>
                            <button
                                onClick={() => { logout(); navigate('/login'); }}
                                className="flex items-center gap-1.5 px-3 py-2 text-surface-500 hover:text-danger-500 hover:bg-danger-400/10 rounded-lg transition-colors text-sm"
                            >
                                <HiOutlineLogout className="text-lg" />
                                <span className="hidden sm:block">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-surface-900">My Projects</h2>
                        <p className="text-surface-500 mt-1">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowJoin(true)}
                            className="flex items-center gap-2 px-4 py-2.5 border border-surface-300 text-surface-700 rounded-xl hover:bg-surface-100 transition-colors font-medium text-sm"
                        >
                            <HiOutlineKey className="text-lg" /> Join Project
                        </button>
                        <button
                            onClick={() => setShowCreate(true)}
                            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all font-medium text-sm"
                        >
                            <HiOutlinePlus className="text-lg" /> New Project
                        </button>
                    </div>
                </div>

                {/* Projects Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                    </div>
                ) : projects.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <HiOutlineFolder className="text-4xl text-surface-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-surface-700 mb-2">No projects yet</h3>
                        <p className="text-surface-500 mb-6">Create a new project or join one with an invite code</p>
                        <button
                            onClick={() => setShowCreate(true)}
                            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                        >
                            Create Your First Project
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project, index) => (
                            <div
                                key={project._id}
                                className="bg-white rounded-2xl border border-surface-200 overflow-hidden hover:shadow-xl hover:shadow-surface-200/50 transition-all duration-300 cursor-pointer group animate-fade-in"
                                onClick={() => navigate(`/project/${project._id}`)}
                            >
                                <div className={`h-2 bg-gradient-to-r ${getProjectColor(index)}`} />
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-bold text-surface-900 group-hover:text-primary-600 transition-colors truncate pr-2">
                                            {project.name}
                                        </h3>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDelete(project._id); }}
                                            className="opacity-0 group-hover:opacity-100 p-1.5 text-surface-400 hover:text-danger-500 hover:bg-danger-400/10 rounded-lg transition-all"
                                        >
                                            <HiOutlineTrash />
                                        </button>
                                    </div>
                                    {project.description && (
                                        <p className="text-surface-500 text-sm mb-4 line-clamp-2">{project.description}</p>
                                    )}
                                    <div className="flex items-center justify-between pt-4 border-t border-surface-100">
                                        <div className="flex items-center gap-1.5 text-surface-400 text-sm">
                                            <HiOutlineUserGroup />
                                            <span>{project.members?.length || 0} member{project.members?.length !== 1 ? 's' : ''}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-surface-400 text-xs">
                                            <HiOutlineClock />
                                            <span>{format(new Date(project.updatedAt), 'MMM d, yyyy')}</span>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center gap-2 text-xs text-surface-400">
                                        <span className="px-2 py-0.5 bg-surface-100 rounded-md font-mono">
                                            {project.inviteCode}
                                        </span>
                                        <span>Invite Code</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Project Modal */}
            {showCreate && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowCreate(false)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in" onClick={e => e.stopPropagation()}>
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-surface-900 mb-1">Create New Project</h3>
                            <p className="text-surface-500 text-sm mb-6">Set up a new workspace for your team</p>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 mb-1.5">Project Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={createForm.name}
                                        onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-surface-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-surface-800 bg-surface-50"
                                        placeholder="My Awesome Project"
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 mb-1.5">Description (optional)</label>
                                    <textarea
                                        value={createForm.description}
                                        onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border border-surface-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-surface-800 bg-surface-50 resize-none"
                                        rows={3}
                                        placeholder="What's this project about?"
                                    />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-3 border border-surface-300 text-surface-700 rounded-xl font-medium hover:bg-surface-100 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Join Project Modal */}
            {showJoin && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowJoin(false)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in" onClick={e => e.stopPropagation()}>
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-surface-900 mb-1">Join a Project</h3>
                            <p className="text-surface-500 text-sm mb-6">Enter the invite code shared by your team</p>
                            <form onSubmit={handleJoin} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 mb-1.5">Invite Code</label>
                                    <input
                                        type="text"
                                        required
                                        value={joinCode}
                                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                                        className="w-full px-4 py-3 rounded-xl border border-surface-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-surface-800 bg-surface-50 font-mono text-center text-lg tracking-widest"
                                        placeholder="ABCD1234"
                                        maxLength={8}
                                        autoFocus
                                    />
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setShowJoin(false)} className="flex-1 py-3 border border-surface-300 text-surface-700 rounded-xl font-medium hover:bg-surface-100 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all">Join</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
