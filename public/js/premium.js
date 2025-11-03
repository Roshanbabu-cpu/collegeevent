// Initialize AOS (Animate On Scroll)
document.addEventListener('DOMContentLoaded', function() {
    // Counter Animation
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const increment = target / 200;
        
        const updateCounter = () => {
            const current = +counter.innerText;
            if (current < target) {
                counter.innerText = Math.ceil(current + increment);
                setTimeout(updateCounter, 10);
            } else {
                counter.innerText = target + '+';
            }
        };
        
        updateCounter();
    });
    
    // Load Upcoming Events
    loadUpcomingEvents();
    
    // Pause scrolling on hover
    const scrollContent = document.querySelector('.scroll-content');
    if (scrollContent) {
        scrollContent.addEventListener('mouseenter', () => {
            scrollContent.style.animationPlayState = 'paused';
        });
        
        scrollContent.addEventListener('mouseleave', () => {
            scrollContent.style.animationPlayState = 'running';
        });
    }
});

async function loadUpcomingEvents() {
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        
        const carousel = document.getElementById('eventsCarousel');
        if (!carousel) return;
        
        const upcoming = events.slice(0, 3);
        
        carousel.innerHTML = upcoming.map((event, index) => `
            <div class="carousel-item ${index === 0 ? 'active' : ''}">
                <div class="row justify-content-center">
                    <div class="col-md-8">
                        <div class="event-card-premium">
                            <div class="event-date-badge">
                                ${new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </div>
                            <h3>${event.event_name}</h3>
                            <p class="event-type">
                                <span class="badge bg-${getEventColor(event.event_type)}">${event.event_type}</span>
                            </p>
                            <p>${event.description || 'Join us for this exciting event!'}</p>
                            <p><i class="fas fa-map-marker-alt"></i> ${event.venue}</p>
                            <a href="/events" class="btn btn-premium-primary">View Details</a>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

function getEventColor(type) {
    const colors = {
        'Technical': 'primary',
        'Cultural': 'warning',
        'Sports': 'success'
    };
    return colors[type] || 'secondary';
}
