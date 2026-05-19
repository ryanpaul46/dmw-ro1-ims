const router = require('express').Router();
const { getAll, getByClient, create, updateStatus, getStats } = require('../controllers/transactionsController');
const { auth } = require('../middleware/auth');

router.use(auth);
router.get('/stats', getStats);
router.get('/', getAll);
router.get('/client/:clientId', getByClient);
router.post('/', create);
router.put('/:id', updateStatus);

module.exports = router;
