import api from './api';

export const getTasks = (projectId) => api.get(`/tasks/${projectId}`);
export const createTask = (data) => api.post('/tasks', data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const reorderTasks = (tasks) => api.put('/tasks/reorder', { tasks });
