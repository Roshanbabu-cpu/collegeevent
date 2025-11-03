const bcrypt = require('bcrypt');
const mysql = require('mysql2');
require('dotenv').config();

async function createAdmin() {
    // Create database connection
    const connection = mysql.createConnection({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 8889,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        database: process.env.DB_NAME || 'coep_events'
    });

    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash('admin@123', 10);
        
        console.log('Generated hash:', hashedPassword);
        
        // Delete existing admin
        connection.query('DELETE FROM admin WHERE username = ?', ['admin'], (err) => {
            if (err) console.log('Note: No existing admin to delete');
            
            // Insert new admin with correct hash
            connection.query(
                'INSERT INTO admin (username, password) VALUES (?, ?)',
                ['admin', hashedPassword],
                (err, results) => {
                    if (err) {
                        console.error('❌ Error creating admin:', err.message);
                    } else {
                        console.log('✅ Admin created successfully!');
                        console.log('Username: admin');
                        console.log('Password: admin@123');
                        console.log('\nYou can now login at http://localhost:3000/admin-login');
                    }
                    connection.end();
                }
            );
        });
    } catch (error) {
        console.error('Error:', error);
        connection.end();
    }
}

createAdmin();
