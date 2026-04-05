const router = require('express').Router();
const auth = require('../middleware/auth');
const { getComments, createComment } = require('../controllers/commentController');

router.get('/:taskId', auth, getComments);
router.post('/', auth, createComment);

module.exports = router;
