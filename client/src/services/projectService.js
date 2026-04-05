import api from './api';

export const getProjects = () => api.get('/projects');
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const joinProject = (inviteCode) => api.post('/projects/join', { inviteCode });
export const removeMember = (projectId, userId) => api.delete(`/projects/${projectId}/members/${userId}`);
