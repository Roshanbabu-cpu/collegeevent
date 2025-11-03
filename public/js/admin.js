// Admin Login Handler
document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const loginData = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value
    };
    
    try {
        const response = await fetch('/api/auth/admin-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Login successful!', 'success');
            setTimeout(() => window.location.href = '/dashboard', 1500);
        } else {
            showMessage(data.error || 'Login failed', 'danger');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'danger');
    }
});

// Check Admin Auth
async function checkAdminAuth() {
    const response = await fetch('/api/auth/check-session');
    const data = await response.json();
    
    if (!data.loggedIn || !data.isAdmin) {
        window.location.href = '/admin-login';
        return false;
    }
    return true;
}

// Load Dashboard Stats
async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const stats = await response.json();
        
        document.getElementById('totalEvents').textContent = stats.totalEvents;
        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('totalRegistrations').textContent = stats.totalRegistrations;
        document.getElementById('pendingRegistrations').textContent = stats.pendingRegistrations;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Events Table
async function loadEventsTable() {
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        
        document.getElementById('eventsTable').innerHTML = `
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Venue</th>
                        <th>Capacity</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${events.map(event => `
                        <tr>
                            <td>${event.event_id}</td>
                            <td>${event.event_name}</td>
                            <td>${event.event_type}</td>
                            <td>${new Date(event.event_date).toLocaleDateString()}</td>
                            <td>${event.venue}</td>
                            <td>${event.capacity}</td>
                            <td>
                                <button class="btn btn-danger btn-sm" onclick="deleteEvent(${event.event_id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

// Load Registrations Table
async function loadRegistrationsTable() {
    try {
        const response = await fetch('/api/admin/registrations');
        const registrations = await response.json();
        
        document.getElementById('registrationsTable').innerHTML = `
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Event</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${registrations.map(reg => `
                        <tr>
                            <td>${reg.user_name}</td>
                            <td>${reg.email}</td>
                            <td>${reg.event_name}</td>
                            <td>${new Date(reg.reg_date).toLocaleDateString()}</td>
                            <td><span class="badge bg-${getStatusColor(reg.status)}">${reg.status}</span></td>
                            <td>
                                <button class="btn btn-success btn-sm" onclick="updateStatus(${reg.reg_id}, 'Approved')">Approve</button>
                                <button class="btn btn-danger btn-sm" onclick="updateStatus(${reg.reg_id}, 'Rejected')">Reject</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading registrations:', error);
    }
}

// Load Users Table
async function loadUsersTable() {
    try {
        const response = await fetch('/api/admin/users');
        const users = await response.json();
        
        document.getElementById('usersTable').innerHTML = `
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Department</th>
                        <th>Joined</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(user => `
                        <tr>
                            <td>${user.user_id}</td>
                            <td>${user.name}</td>
                            <td>${user.email}</td>
                            <td>${user.phone}</td>
                            <td>${user.department}</td>
                            <td>${new Date(user.created_at).toLocaleDateString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Add Event Form Handler
document.getElementById('addEventForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const eventData = {
        event_name: document.getElementById('event_name').value,
        event_type: document.getElementById('event_type').value,
        event_date: document.getElementById('event_date').value,
        venue: document.getElementById('venue').value,
        description: document.getElementById('description').value,
        image_url: document.getElementById('image_url').value,
        capacity: parseInt(document.getElementById('capacity').value)
    };
    
    try {
        const response = await fetch('/api/admin/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        });
        
        if (response.ok) {
            alert('Event added successfully!');
            document.getElementById('addEventForm').reset();
            bootstrap.Modal.getInstance(document.getElementById('addEventModal')).hide();
            loadEventsTable();
        }
    } catch (error) {
        alert('Error adding event');
    }
});

async function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        try {
            await fetch(`/api/admin/events/${eventId}`, { method: 'DELETE' });
            loadEventsTable();
        } catch (error) {
            alert('Error deleting event');
        }
    }
}

async function updateStatus(regId, status) {
    try {
        await fetch(`/api/admin/registrations/${regId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        loadRegistrationsTable();
    } catch (error) {
        alert('Error updating status');
    }
}

function getStatusColor(status) {
    const colors = { 'Pending': 'warning', 'Approved': 'success', 'Rejected': 'danger' };
    return colors[status] || 'secondary';
}

document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
});

// Load dashboard data
window.addEventListener('load', async () => {
    if (window.location.pathname === '/dashboard') {
        if (await checkAdminAuth()) {
            loadStats();
            loadEventsTable();
            loadRegistrationsTable();
            loadUsersTable();
        }
    }
});

function showMessage(message, type) {
    const msgDiv = document.getElementById('message');
    if (msgDiv) {
        msgDiv.className = `alert alert-${type}`;
        msgDiv.textContent = message;
        msgDiv.style.display = 'block';
        setTimeout(() => msgDiv.style.display = 'none', 5000);
    }
}
