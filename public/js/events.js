let allEvents = [];

async function loadEvents() {
    try {
        const type = document.getElementById('filterType').value;
        const search = document.getElementById('searchInput').value;
        
        const response = await fetch(`/api/events?type=${type}&search=${search}`);
        allEvents = await response.json();
        displayEvents(allEvents);
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

function displayEvents(events) {
    const container = document.getElementById('eventsContainer');
    
    if (events.length === 0) {
        container.innerHTML = '<p class="text-center">No events found</p>';
        return;
    }
    
    container.innerHTML = events.map(event => `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <img src="${event.image_url || '/images/default-event.jpg'}" class="card-img-top" alt="${event.event_name}">
                <div class="card-body">
                    <span class="badge bg-${getEventColor(event.event_type)}">${event.event_type}</span>
                    <h5 class="card-title mt-2">${event.event_name}</h5>
                    <p class="card-text">${event.description || ''}</p>
                    <p><strong>Date:</strong> ${new Date(event.event_date).toLocaleDateString()}</p>
                    <p><strong>Venue:</strong> ${event.venue}</p>
                    <p><strong>Capacity:</strong> ${event.capacity}</p>
                    <button class="btn btn-primary" onclick="registerForEvent(${event.event_id})">Register Now</button>
                </div>
            </div>
        </div>
    `).join('');
}

function getEventColor(type) {
    const colors = {
        'Technical': 'primary',
        'Cultural': 'warning',
        'Sports': 'success'
    };
    return colors[type] || 'secondary';
}

async function registerForEvent(eventId) {
    try {
        const response = await fetch('/api/events/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventId })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(data.message);
        } else {
            if (response.status === 401) {
                window.location.href = '/login';
            } else {
                alert(data.error);
            }
        }
    } catch (error) {
        alert('Error registering for event');
    }
}

document.getElementById('filterType')?.addEventListener('change', loadEvents);
document.getElementById('searchInput')?.addEventListener('input', loadEvents);

window.addEventListener('load', loadEvents);
