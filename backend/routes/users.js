const router = require('express').Router();
const { getAll, create, update, remove } = require('../controllers/usersController');
const { auth, adminOnly } = require('../middleware/auth');

router.use(auth, adminOnly);
router.get('/', getAll);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
