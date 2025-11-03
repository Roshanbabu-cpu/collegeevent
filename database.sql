-- Create Database
CREATE DATABASE IF NOT EXISTS coep_events;
USE coep_events;

-- Users Table
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    department VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events Table
CREATE TABLE events (
    event_id INT PRIMARY KEY AUTO_INCREMENT,
    event_name VARCHAR(200) NOT NULL,
    event_type ENUM('Technical', 'Cultural', 'Sports') NOT NULL,
    event_date DATE NOT NULL,
    venue VARCHAR(200) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    capacity INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Registrations Table
CREATE TABLE registrations (
    reg_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    reg_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (user_id, event_id)
);

-- Admin Table
CREATE TABLE admin (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Default Admin (password: admin123)
INSERT INTO admin (username, password) VALUES 
('admin', '$2b$10$8ZqP5EqQY5xH5J5KZGVxj.8vxKqFZrJDpPqYYqGH5vKqGH5vKqGH5u');

-- Sample Events Data
INSERT INTO events (event_name, event_type, event_date, venue, description, image_url, capacity) VALUES
('TechFest 2025', 'Technical', '2025-12-15', 'Main Auditorium', 'Annual technical festival with coding competitions, hackathons, and tech talks.', '/images/techfest.jpg', 500),
('Ganesh Festival', 'Cultural', '2025-09-10', 'College Ground', 'Traditional Ganesh festival celebration with cultural performances.', '/images/ganesh.jpg', 1000),
('Sports Day', 'Sports', '2025-11-20', 'Sports Complex', 'Inter-department sports competition including cricket, football, and athletics.', '/images/sports.jpg', 800),
('Code Wars', 'Technical', '2025-10-05', 'Computer Lab', 'Competitive programming competition for all departments.', '/images/codewars.jpg', 150),
('Cultural Night', 'Cultural', '2025-12-20', 'Open Air Theatre', 'Annual cultural night with dance, music, and drama performances.', '/images/cultural.jpg', 600);

-- Sample Users Data
INSERT INTO users (name, email, password, phone, department) VALUES
('Rahul Sharma', 'rahul@coep.ac.in', '$2b$10$8ZqP5EqQY5xH5J5KZGVxj.8vxKqFZrJDpPqYYqGH5vKqGH5vKqGH5u', '9876543210', 'Computer Engineering'),
('Priya Patel', 'priya@coep.ac.in', '$2b$10$8ZqP5EqQY5xH5J5KZGVxj.8vxKqFZrJDpPqYYqGH5vKqGH5vKqGH5u', '9876543211', 'Electronics'),
('Amit Kumar', 'amit@coep.ac.in', '$2b$10$8ZqP5EqQY5xH5J5KZGVxj.8vxKqFZrJDpPqYYqGH5vKqGH5vKqGH5u', '9876543212', 'Mechanical');

UPDATE events SET image_url = '/images/mindspark.jpeg' WHERE event_name = 'MindSpark 2025';
UPDATE events SET image_url = '/images/psf.png' WHERE event_name = 'Pune Start-Up Fest (PSF) 2025';
UPDATE events SET image_url = '/images/zest.jpeg' WHERE event_name = 'ZEST 2026';
UPDATE events SET image_url = '/images/impression.png' WHERE event_name = 'Impressions 2026';
UPDATE events SET image_url = '/images/ganpati.jpg' WHERE event_name = 'Ganesh Festival';
UPDATE events SET image_url = '/images/codewar.jpeg' WHERE event_name = 'Code Wars';
UPDATE events SET image_url = '/images/Logo_techfest.jpeg' WHERE event_name = 'TechFest 2025';
UPDATE events SET image_url = '/images/sport.jpeg' WHERE event_name = 'Sports Day';
UPDATE events SET image_url = '/images/cultural.jpeg' WHERE event_name = 'Cultural Night';
