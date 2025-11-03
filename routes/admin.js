const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Middleware (defined inline)
const isAdmin = (req, res, next) => {
    if (req.session.adminId) {
        next();
    } else {
        res.status(401).json({ error: 'Admin access required' });
    }
};

// Get dashboard stats
router.get('/stats', isAdmin, async (req, res) => {
    try {
        const [events] = await db.query('SELECT COUNT(*) as count FROM events');
        const [users] = await db.query('SELECT COUNT(*) as count FROM users');
        const [registrations] = await db.query('SELECT COUNT(*) as count FROM registrations');
        const [pending] = await db.query('SELECT COUNT(*) as count FROM registrations WHERE status = "Pending"');

        res.json({
            totalEvents: events[0].count,
            totalUsers: users[0].count,
            totalRegistrations: registrations[0].count,
            pendingRegistrations: pending[0].count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// Add new event
router.post('/events', isAdmin, async (req, res) => {
    try {
        const { event_name, event_type, event_date, venue, description, image_url, capacity } = req.body;

        const [result] = await db.query(
            'INSERT INTO events (event_name, event_type, event_date, venue, description, image_url, capacity) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [event_name, event_type, event_date, venue, description, image_url, capacity]
        );

        res.json({ message: 'Event added successfully', eventId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to add event' });
    }
});

// Update event
router.put('/events/:id', isAdmin, async (req, res) => {
    try {
        const { event_name, event_type, event_date, venue, description, image_url, capacity } = req.body;

        await db.query(
            'UPDATE events SET event_name=?, event_type=?, event_date=?, venue=?, description=?, image_url=?, capacity=? WHERE event_id=?',
            [event_name, event_type, event_date, venue, description, image_url, capacity, req.params.id]
        );

        res.json({ message: 'Event updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update event' });
    }
});

// Delete event
router.delete('/events/:id', isAdmin, async (req, res) => {
    try {
        await db.query('DELETE FROM events WHERE event_id = ?', [req.params.id]);
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete event' });
    }
});

// Get all users
router.get('/users', isAdmin, async (req, res) => {
    try {
        const [users] = await db.query('SELECT user_id, name, email, phone, department, created_at FROM users');
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get all registrations
router.get('/registrations', isAdmin, async (req, res) => {
    try {
        const [registrations] = await db.query(
            `SELECT r.reg_id, r.reg_date, r.status, 
                    u.name as user_name, u.email, u.phone, u.department,
                    e.event_name, e.event_type, e.event_date
             FROM registrations r
             JOIN users u ON r.user_id = u.user_id
             JOIN events e ON r.event_id = e.event_id
             ORDER BY r.reg_date DESC`
        );
        res.json(registrations);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch registrations' });
    }
});

// Update registration status
router.put('/registrations/:id', isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        await db.query('UPDATE registrations SET status = ? WHERE reg_id = ?', [status, req.params.id]);
        res.json({ message: 'Registration status updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update status' });
    }
});

module.exports = router;
