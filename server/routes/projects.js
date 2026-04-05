const router = require('express').Router();
const auth = require('../middleware/auth');
const {
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    joinProject,
    removeMember
} = require('../controllers/projectController');

router.get('/', auth, getProjects);
router.get('/:id', auth, getProject);
router.post('/', auth, createProject);
router.post('/join', auth, joinProject);
router.put('/:id', auth, updateProject);
router.delete('/:id', auth, deleteProject);
router.delete('/:id/members/:userId', auth, removeMember);

module.exports = router;
