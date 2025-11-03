const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');

// User Registration
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, department } = req.body;

        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            'INSERT INTO users (name, email, password, phone, department) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, department]
        );

        res.json({ message: 'Registration successful', userId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// User Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        req.session.userId = user.user_id;
        req.session.userName = user.name;

        res.json({ 
            message: 'Login successful', 
            user: { 
                id: user.user_id, 
                name: user.name, 
                email: user.email,
                department: user.department
            } 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Admin Login
// Admin Login with DEBUG
router.post('/admin-login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        console.log('=== ADMIN LOGIN DEBUG ===');
        console.log('Username entered:', username);
        console.log('Password entered:', password);
        
        const [admins] = await db.query('SELECT * FROM admin WHERE username = ?', [username]);
        
        if (admins.length === 0) {
            console.log('❌ Admin not found in database');
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const admin = admins[0];
        console.log('✓ Admin found:', admin.username);
        console.log('Stored hash:', admin.password);
        console.log('Password to compare:', password);
        
        const validPassword = await bcrypt.compare(password, admin.password);
        
        console.log('Password match result:', validPassword);
        console.log('========================');

        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        req.session.adminId = admin.admin_id;
        req.session.adminName = admin.username;

        res.json({ 
            message: 'Admin login successful', 
            admin: { id: admin.admin_id, username: admin.username } 
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Login failed: ' + error.message });
    }
});


// Logout
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
});

// Check Session
router.get('/check-session', (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true, userId: req.session.userId, userName: req.session.userName });
    } else if (req.session.adminId) {
        res.json({ loggedIn: true, isAdmin: true, adminId: req.session.adminId });
    } else {
        res.json({ loggedIn: false });
    }
});

module.exports = router;
