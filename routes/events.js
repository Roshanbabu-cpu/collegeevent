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

// Get all events
router.get('/', async (req, res) => {
    try {
        const { type, search } = req.query;
        let query = 'SELECT * FROM events WHERE 1=1';
        const params = [];

        if (type && type !== 'all') {
            query += ' AND event_type = ?';
            params.push(type);
        }

        if (search) {
            query += ' AND event_name LIKE ?';
            params.push(`%${search}%`);
        }

        query += ' ORDER BY event_date DESC';

        const [events] = await db.query(query, params);
        res.json(events);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

// Get single event
router.get('/:id', async (req, res) => {
    try {
        const [events] = await db.query('SELECT * FROM events WHERE event_id = ?', [req.params.id]);
        if (events.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }

        const [count] = await db.query(
            'SELECT COUNT(*) as registered FROM registrations WHERE event_id = ? AND status = "Approved"',
            [req.params.id]
        );

        res.json({ ...events[0], registeredCount: count[0].registered });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch event' });
    }
});

// Register for event
router.post('/register', isAuthenticated, async (req, res) => {
    try {
        const { eventId } = req.body;
        const userId = req.session.userId;

        const [existing] = await db.query(
            'SELECT * FROM registrations WHERE user_id = ? AND event_id = ?',
            [userId, eventId]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: 'Already registered for this event' });
        }

        const [event] = await db.query('SELECT capacity FROM events WHERE event_id = ?', [eventId]);
        const [registrations] = await db.query(
            'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "Approved"',
            [eventId]
        );

        if (registrations[0].count >= event[0].capacity) {
            return res.status(400).json({ error: 'Event is full' });
        }

        await db.query(
            'INSERT INTO registrations (user_id, event_id, status) VALUES (?, ?, "Pending")',
            [userId, eventId]
        );

        res.json({ message: 'Registration successful! Waiting for approval.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Get user's registrations
router.get('/user/my-registrations', isAuthenticated, async (req, res) => {
    try {
        const userId = req.session.userId;
        const [registrations] = await db.query(
            `SELECT r.reg_id, r.reg_date, r.status, e.* 
             FROM registrations r 
             JOIN events e ON r.event_id = e.event_id 
             WHERE r.user_id = ?
             ORDER BY r.reg_date DESC`,
            [userId]
        );
        res.json(registrations);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch registrations' });
    }
});

module.exports = router;
