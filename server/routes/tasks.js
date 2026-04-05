const router = require('express').Router();
const auth = require('../middleware/auth');
const {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks
} = require('../controllers/taskController');

router.get('/:projectId', auth, getTasks);
router.post('/', auth, createTask);
router.put('/reorder', auth, reorderTasks);
router.put('/:id', auth, updateTask);
router.delete('/:id', auth, deleteTask);

module.exports = router;
