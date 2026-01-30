// ===== EMPLOYEES.JS - Employee Management =====

document.addEventListener('DOMContentLoaded', function() {
    initSearch();
    initFilters();
    initViewToggle();
    initPagination();
});

// ===== SEARCH =====
function initSearch() {
    const searchInput = document.getElementById('searchEmployee');
    if (!searchInput) return;
    
    let debounceTimer;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const query = this.value.toLowerCase();
            filterEmployees(query);
        }, 300);
    });
}

function filterEmployees(query) {
    const cards = document.querySelectorAll('.employee-card');
    
    cards.forEach(card => {
        const name = card.querySelector('.employee-info h4').textContent.toLowerCase();
        const role = card.querySelector('.employee-info .role').textContent.toLowerCase();
        const dept = card.querySelector('.employee-info .department').textContent.toLowerCase();
        
        const matches = name.includes(query) || role.includes(query) || dept.includes(query);
        
        card.style.display = matches ? '' : 'none';
        
        if (matches && query) {
            card.style.animation = 'fadeIn 0.3s ease';
        }
    });
    
    // Show no results message
    const visibleCards = document.querySelectorAll('.employee-card[style=""]').length + 
                        document.querySelectorAll('.employee-card:not([style])').length;
    
    toggleNoResults(visibleCards === 0);
}

function toggleNoResults(show) {
    let noResults = document.querySelector('.no-results');
    
    if (show && !noResults) {
        noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.innerHTML = `
            <i class="fas fa-search"></i>
            <h3>No employees found</h3>
            <p>Try adjusting your search or filter criteria</p>
        `;
        noResults.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            padding: 3rem;
            color: var(--gray-500);
        `;
        noResults.querySelector('i').style.cssText = `
            font-size: 3rem;
            margin-bottom: 1rem;
            opacity: 0.5;
        `;
        
        document.getElementById('employeesGrid').appendChild(noResults);
    } else if (!show && noResults) {
        noResults.remove();
    }
}

// ===== FILTERS =====
function initFilters() {
    const departmentFilter = document.getElementById('departmentFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    [departmentFilter, statusFilter].forEach(filter => {
        if (filter) {
            filter.addEventListener('change', applyFilters);
        }
    });
}

function applyFilters() {
    const department = document.getElementById('departmentFilter')?.value.toLowerCase() || '';
    const status = document.getElementById('statusFilter')?.value.toLowerCase() || '';
    
    const cards = document.querySelectorAll('.employee-card');
    
    cards.forEach(card => {
        const cardDept = card.querySelector('.department')?.textContent.toLowerCase() || '';
        const cardStatus = card.querySelector('.status-badge')?.textContent.toLowerCase() || '';
        
        const deptMatch = !department || cardDept.includes(department);
        const statusMatch = !status || cardStatus.includes(status);
        
        card.style.display = (deptMatch && statusMatch) ? '' : 'none';
    });
}

// ===== VIEW TOGGLE =====
function initViewToggle() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const grid = document.getElementById('employeesGrid');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.dataset.view;
            
            if (view === 'list') {
                grid.classList.add('list-view');
            } else {
                grid.classList.remove('list-view');
            }
        });
    });
}

// ===== PAGINATION =====
function initPagination() {
    const pageBtns = document.querySelectorAll('.page-btn:not(:disabled)');
    
    pageBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (this.querySelector('i')) {
                // Navigation button
                const isNext = this.querySelector('.fa-chevron-right');
                const activePage = document.querySelector('.page-btn.active');
                const pageNum = parseInt(activePage?.textContent) || 1;
                
                if (isNext) {
                    navigateToPage(pageNum + 1);
                } else {
                    navigateToPage(pageNum - 1);
                }
            } else {
                // Number button
                const pageNum = parseInt(this.textContent);
                navigateToPage(pageNum);
            }
        });
    });
}

function navigateToPage(pageNum) {
    const pageBtns = document.querySelectorAll('.page-btn');
    
    pageBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === String(pageNum)) {
            btn.classList.add('active');
        }
    });
    
    // Update prev/next button states
    const prevBtn = document.querySelector('.page-btn:first-child');
    const nextBtn = document.querySelector('.page-btn:last-child');
    
    if (prevBtn) prevBtn.disabled = pageNum <= 1;
    if (nextBtn) nextBtn.disabled = pageNum >= 26; // Assuming 26 pages
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Load page data (simulated)
    loadPageData(pageNum);
}

function loadPageData(pageNum) {
    // Simulate loading
    const grid = document.getElementById('employeesGrid');
    grid.style.opacity = '0.5';
    
    setTimeout(() => {
        grid.style.opacity = '1';
        // In real app, fetch and render new data here
    }, 300);
}

// ===== EXPORT =====
document.getElementById('exportBtn')?.addEventListener('click', function() {
    // Simulate export
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
    this.disabled = true;
    
    setTimeout(() => {
        this.innerHTML = '<i class="fas fa-check"></i> Exported!';
        
        setTimeout(() => {
            this.innerHTML = '<i class="fas fa-download"></i> Export';
            this.disabled = false;
        }, 2000);
    }, 1500);
});