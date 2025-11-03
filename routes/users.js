const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Middleware (defined inline)
const isAuthenticated = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Please login to continue' });
    }
};

// Get user profile
router.get('/profile', isAuthenticated, async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT user_id, name, email, phone, department, created_at FROM users WHERE user_id = ?',
            [req.session.userId]
        );
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(users[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

module.exports = router;
