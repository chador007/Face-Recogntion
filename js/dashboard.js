// ===== DASHBOARD.JS - Dashboard Functionality =====

document.addEventListener('DOMContentLoaded', function() {
    initCharts();
    updateLiveTime();
    simulateActivity();
});

// ===== CHARTS =====
function initCharts() {
    initAttendanceChart();
    initDistributionChart();
}

function initAttendanceChart() {
    const ctx = document.getElementById('attendanceChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
                {
                    label: 'Present',
                    data: [142, 138, 145, 140, 148, 45, 12],
                    backgroundColor: 'rgba(16, 185, 129, 0.8)',
                    borderRadius: 6,
                    borderSkipped: false,
                },
                {
                    label: 'Absent',
                    data: [14, 18, 11, 16, 8, 111, 144],
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderRadius: 6,
                    borderSkipped: false,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        boxWidth: 12,
                        boxHeight: 12,
                        borderRadius: 3,
                        useBorderRadius: true,
                        padding: 20,
                        font: {
                            size: 12,
                            family: 'Inter'
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 12,
                            family: 'Inter'
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: {
                            size: 12,
                            family: 'Inter'
                        }
                    }
                }
            }
        }
    });
}

function initDistributionChart() {
    const ctx = document.getElementById('distributionChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Present', 'Absent'],
            datasets: [{
                data: [142, 14],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.9)',
                    'rgba(239, 68, 68, 0.9)'
                ],
                borderWidth: 0,
                cutout: '75%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// ===== LIVE TIME UPDATE =====
function updateLiveTime() {
    const updateTime = () => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        
        const liveTimeEl = document.getElementById('liveTime');
        if (liveTimeEl) {
            liveTimeEl.textContent = timeStr;
        }
    };
    
    updateTime();
    setInterval(updateTime, 1000);
}

// ===== SIMULATE LIVE ACTIVITY =====
function simulateActivity() {
    const activities = [
        { type: 'checkin', name: 'Emma Watson', time: 'Just now' },
        { type: 'checkout', name: 'Chris Evans', time: '1 minute ago' },
        { type: 'checkin', name: 'Scarlett Johnson', time: '2 minutes ago' },
        { type: 'late', name: 'Robert Downey', time: '5 minutes ago' }
    ];
    
    const activityFeed = document.getElementById('activityFeed');
    if (!activityFeed) return;
    
    // Simulate new activity every 30 seconds
    setInterval(() => {
        const randomActivity = activities[Math.floor(Math.random() * activities.length)];
        const newActivity = createActivityElement(randomActivity);
        
        // Add animation class
        newActivity.style.opacity = '0';
        newActivity.style.transform = 'translateY(-20px)';
        
        activityFeed.insertBefore(newActivity, activityFeed.firstChild);
        
        // Animate in
        setTimeout(() => {
            newActivity.style.transition = 'all 0.3s ease';
            newActivity.style.opacity = '1';
            newActivity.style.transform = 'translateY(0)';
        }, 10);
        
        // Remove last item if too many
        if (activityFeed.children.length > 10) {
            activityFeed.lastChild.remove();
        }
    }, 30000);
}

function createActivityElement(activity) {
    const div = document.createElement('div');
    div.className = `activity-item ${activity.type}`;
    
    const icons = {
        checkin: 'fa-sign-in-alt',
        checkout: 'fa-sign-out-alt',
        late: 'fa-clock',
        'new-employee': 'fa-user-plus'
    };
    
    const messages = {
        checkin: 'checked in',
        checkout: 'checked out',
        late: 'checked in late',
        'new-employee': 'was registered'
    };
    
    div.innerHTML = `
        <div class="activity-icon">
            <i class="fas ${icons[activity.type]}"></i>
        </div>
        <div class="activity-content">
            <p><strong>${activity.name}</strong> ${messages[activity.type]}</p>
            <span class="time">${activity.time}</span>
        </div>
    `;
    
    return div;
}

// ===== REFRESH DATA =====
function refreshDashboardData() {
    // Simulate data refresh
    const stats = {
        totalEmployees: Math.floor(150 + Math.random() * 20),
        presentToday: Math.floor(130 + Math.random() * 20),
        lateArrivals: Math.floor(5 + Math.random() * 10),
        absentToday: Math.floor(10 + Math.random() * 10)
    };
    
    // Update UI
    Object.keys(stats).forEach(key => {
        const el = document.getElementById(key);
        if (el) {
            animateNumber(el, parseInt(el.textContent), stats[key]);
        }
    });
}

function animateNumber(element, from, to) {
    const duration = 500;
    const start = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(from + (to - from) * easeOutQuad(progress));
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

function easeOutQuad(t) {
    return t * (2 - t);
}