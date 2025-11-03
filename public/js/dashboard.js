async function checkAuth() {
    const response = await fetch('/api/auth/check-session');
    const data = await response.json();
    
    if (!data.loggedIn || data.isAdmin) {
        window.location.href = '/login';
        return false;
    }
    
    document.getElementById('userNameDisplay').textContent = `Welcome, ${data.userName}`;
    return true;
}

async function loadProfile() {
    try {
        const response = await fetch('/api/users/profile');
        const profile = await response.json();
        
        document.getElementById('profileInfo').innerHTML = `
            <p><strong>Name:</strong> ${profile.name}</p>
            <p><strong>Email:</strong> ${profile.email}</p>
            <p><strong>Phone:</strong> ${profile.phone}</p>
            <p><strong>Department:</strong> ${profile.department}</p>
            <p><strong>Joined:</strong> ${new Date(profile.created_at).toLocaleDateString()}</p>
        `;
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

async function loadRegistrations() {
    try {
        const response = await fetch('/api/events/user/my-registrations');
        const registrations = await response.json();
        
        const container = document.getElementById('registrationsContainer');
        
        if (registrations.length === 0) {
            container.innerHTML = '<p>No registrations yet. <a href="/events">Browse events</a></p>';
            return;
        }
        
        container.innerHTML = `
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>Event Name</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Venue</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${registrations.map(reg => `
                        <tr>
                            <td>${reg.event_name}</td>
                            <td><span class="badge bg-${getEventColor(reg.event_type)}">${reg.event_type}</span></td>
                            <td>${new Date(reg.event_date).toLocaleDateString()}</td>
                            <td>${reg.venue}</td>
                            <td><span class="badge bg-${getStatusColor(reg.status)}">${reg.status}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading registrations:', error);
    }
}

function getEventColor(type) {
    const colors = { 'Technical': 'primary', 'Cultural': 'warning', 'Sports': 'success' };
    return colors[type] || 'secondary';
}

function getStatusColor(status) {
    const colors = { 'Pending': 'warning', 'Approved': 'success', 'Rejected': 'danger' };
    return colors[status] || 'secondary';
}

document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
});

window.addEventListener('load', async () => {
    if (await checkAuth()) {
        loadProfile();
        loadRegistrations();
    }
});
