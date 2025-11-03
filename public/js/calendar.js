let calendar;
let currentEventId = null;

document.addEventListener('DOMContentLoaded', function() {
    const calendarEl = document.getElementById('calendar');
    
    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,listMonth'
        },
        events: loadEvents,
        eventClick: handleEventClick,
        eventClassNames: function(arg) {
            return ['fc-event-' + arg.event.extendedProps.type.toLowerCase()];
        }
    });
    
    calendar.render();
});

async function loadEvents(info, successCallback, failureCallback) {
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        
        const calendarEvents = events.map(event => ({
            id: event.event_id,
            title: event.event_name,
            start: event.event_date,
            extendedProps: {
                type: event.event_type,
                venue: event.venue,
                description: event.description,
                capacity: event.capacity,
                imageUrl: event.image_url
            }
        }));
        
        successCallback(calendarEvents);
    } catch (error) {
        console.error('Error loading events:', error);
        failureCallback(error);
    }
}

function handleEventClick(info) {
    currentEventId = info.event.id;
    const event = info.event;
    
    const modalBody = document.getElementById('eventDetails');
    modalBody.innerHTML = `
        <div class="mb-3">
            ${event.extendedProps.imageUrl ? 
                `<img src="${event.extendedProps.imageUrl}" class="img-fluid rounded mb-3" alt="${event.title}">` : 
                ''}
            <h5>${event.title}</h5>
            <p class="mb-2">
                <span class="badge bg-${getEventColor(event.extendedProps.type)}">${event.extendedProps.type}</span>
            </p>
            <p><strong>Date:</strong> ${new Date(event.start).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })}</p>
            <p><strong>Venue:</strong> ${event.extendedProps.venue}</p>
            <p><strong>Capacity:</strong> ${event.extendedProps.capacity} participants</p>
            ${event.extendedProps.description ? 
                `<p><strong>Description:</strong> ${event.extendedProps.description}</p>` : 
                ''}
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('eventModal'));
    modal.show();
}

document.getElementById('registerEventBtn')?.addEventListener('click', async () => {
    if (!currentEventId) return;
    
    try {
        const response = await fetch('/api/events/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventId: currentEventId })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(data.message);
            bootstrap.Modal.getInstance(document.getElementById('eventModal')).hide();
        } else {
            if (response.status === 401) {
                if (confirm('Please login to register. Go to login page?')) {
                    window.location.href = '/login';
                }
            } else {
                alert(data.error);
            }
        }
    } catch (error) {
        alert('Error registering for event');
    }
});

function getEventColor(type) {
    const colors = {
        'Technical': 'primary',
        'Cultural': 'warning',
        'Sports': 'success'
    };
    return colors[type] || 'secondary';
}
