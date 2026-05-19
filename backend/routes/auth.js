const router = require('express').Router();
const { login, getProfile } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/login', login);
router.get('/profile', auth, getProfile);

module.exports = router;
