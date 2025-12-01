// Data structure
let tasks = [];
let currentView = 'all'; // 'all', 'focus', 'calendar'
let currentFilter = 'all'; // 'all', 'high', 'medium', 'low'
let editingTaskId = null;
let draggedTask = null;
let currentMonth = new Date();
let selectedCalendarDate = null;

// Daily quotes
const quotes = [
    "The secret of getting ahead is getting started. - Mark Twain",
    "Focus on being productive instead of busy. - Tim Ferriss",
    "You don't have to be great to start, but you have to start to be great. - Zig Ziglar",
    "The way to get started is to quit talking and begin doing. - Walt Disney",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "Small daily improvements over time lead to stunning results. - Robin Sharma",
    "The future depends on what you do today. - Mahatma Gandhi",
    "Success is the sum of small efforts repeated day in and day out. - Robert Collier",
    "Do something today that your future self will thank you for. - Sean Patrick Flanery",
    "Productivity is never an accident. It's always the result of commitment. - Paul J. Meyer"
];

// DOM Elements
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const prioritySelect = document.getElementById('prioritySelect');
const categorySelect = document.getElementById('categorySelect');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksContainer = document.getElementById('tasksContainer');
const emptyState = document.getElementById('emptyState');
const progressBar = document.getElementById('progressBar');
const progressValue = document.getElementById('progressValue');
const completedToday = document.getElementById('completedToday');
const totalTasks = document.getElementById('totalTasks');
const dailyQuote = document.getElementById('dailyQuote');
const themeToggle = document.getElementById('themeToggle');
const focusModeBtn = document.getElementById('focusModeBtn');
const allTasksBtn = document.getElementById('allTasksBtn');
const calendarBtn = document.getElementById('calendarBtn');
const app = document.getElementById('app');
const viewTitle = document.getElementById('viewTitle');
const tasksView = document.getElementById('tasksView');
const calendarView = document.getElementById('calendarView');
const calendarGrid = document.getElementById('calendarGrid');
const currentMonthEl = document.getElementById('currentMonth');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const selectedDayTasks = document.getElementById('selectedDayTasks');
const selectedDayTitle = document.getElementById('selectedDayTitle');
const dayTasksContainer = document.getElementById('dayTasksContainer');

// Initialize app
function init() {
    loadData();
    displayQuote();
    setDefaultDate();
    renderTasks();
    updateStats();
    loadTheme();
    setupEventListeners();
    lucide.createIcons();
}

// Setup event listeners
function setupEventListeners() {
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    themeToggle.addEventListener('click', toggleTheme);
    focusModeBtn.addEventListener('click', () => switchView('focus'));
    allTasksBtn.addEventListener('click', () => switchView('all'));
    calendarBtn.addEventListener('click', () => switchView('calendar'));
    prevMonthBtn.addEventListener('click', () => changeMonth(-1));
    nextMonthBtn.addEventListener('click', () => changeMonth(1));

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
}

// Set default date to today
function setDefaultDate() {
    const today = formatDateToString(new Date());
    taskDate.value = today;
}

// Load data from localStorage
function loadData() {
    const savedTasks = localStorage.getItem('focusflow_tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('focusflow_tasks', JSON.stringify(tasks));
}

// Add task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    if (editingTaskId) {
        // Edit existing task
        const task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.text = text;
            task.category = categorySelect.value;
            task.priority = prioritySelect.value;
            task.dueDate = taskDate.value || formatDateToString(new Date());
        }
        editingTaskId = null;
        addTaskBtn.innerHTML = '<i data-lucide="plus"></i><span>Add Task</span>';
        lucide.createIcons();
    } else {
        // Add new task
        const task = {
            id: Date.now(),
            text: text,
            category: categorySelect.value,
            priority: prioritySelect.value,
            completed: false,
            createdAt: formatDateToString(new Date()),
            dueDate: taskDate.value || formatDateToString(new Date())
        };
        tasks.unshift(task);
    }

    taskInput.value = '';
    setDefaultDate();
    saveData();
    renderTasks();
    updateStats();
    
    if (currentView === 'calendar') {
        renderCalendar();
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveData();
        renderTasks();
        updateStats();
        if (currentView === 'calendar') {
            renderCalendar();
        }
    }
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveData();
        renderTasks();
        updateStats();
        checkAllTasksCompleted();
        if (currentView === 'calendar') {
            renderCalendar();
        }
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        taskInput.value = task.text;
        categorySelect.value = task.category;
        prioritySelect.value = task.priority;
        taskDate.value = task.dueDate;
        editingTaskId = id;
        addTaskBtn.innerHTML = '<i data-lucide="check"></i><span>Update Task</span>';
        lucide.createIcons();
        taskInput.focus();
        taskInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Render tasks
function renderTasks() {
    const today = formatDateToString(new Date());
    let filteredTasks = tasks;

    // Apply view filter
    if (currentView === 'focus') {
        filteredTasks = tasks.filter(task => task.dueDate === today);
    }

    // Apply priority filter
    if (currentFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.priority === currentFilter);
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    filteredTasks.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        tasksContainer.innerHTML = '';
        tasksContainer.appendChild(emptyState);
        return;
    }

    emptyState.style.display = 'none';
    tasksContainer.innerHTML = '';

    filteredTasks.forEach((task, index) => {
        const taskElement = createTaskElement(task, index);
        tasksContainer.appendChild(taskElement);
    });

    lucide.createIcons();
}

// Create task element
function createTaskElement(task, index) {
    const taskElement = document.createElement('div');
    taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskElement.draggable = true;
    taskElement.dataset.taskId = task.id;
    taskElement.dataset.index = index;

    const formattedDate = formatDate(task.dueDate);
    const isOverdue = !task.completed && new Date(task.dueDate) < new Date().setHours(0, 0, 0, 0);

    taskElement.innerHTML = `
        <div class="priority-indicator ${task.priority}"></div>
        <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
            onchange="toggleTask(${task.id})"
        >
        <div class="task-content">
            <div class="task-main">
                <span class="task-text">${escapeHtml(task.text)}</span>
            </div>
            <div class="task-meta">
                <span class="category-tag ${task.category}">${task.category}</span>
                <span class="priority-badge ${task.priority}">
                    <i data-lucide="${getPriorityIcon(task.priority)}"></i>
                    ${task.priority}
                </span>
                <span class="task-date ${isOverdue ? 'overdue' : ''}">
                    <i data-lucide="calendar"></i>
                    ${formattedDate}
                </span>
            </div>
        </div>
        <div class="task-actions">
            <button class="task-btn edit" onclick="editTask(${task.id})">
                <i data-lucide="edit"></i>
            </button>
            <button class="task-btn delete" onclick="deleteTask(${task.id})">
                <i data-lucide="trash-2"></i>
            </button>
        </div>
    `;

    // Drag and drop events
    taskElement.addEventListener('dragstart', handleDragStart);
    taskElement.addEventListener('dragend', handleDragEnd);
    taskElement.addEventListener('dragover', handleDragOver);
    taskElement.addEventListener('drop', handleDrop);
    taskElement.addEventListener('dragenter', handleDragEnter);
    taskElement.addEventListener('dragleave', handleDragLeave);

    return taskElement;
}

// Drag and Drop handlers
function handleDragStart(e) {
    draggedTask = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.task-item').forEach(item => {
        item.classList.remove('drag-over');
    });
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    if (this !== draggedTask) {
        this.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }

    if (draggedTask !== this) {
        const draggedId = parseInt(draggedTask.dataset.taskId);
        const targetId = parseInt(this.dataset.taskId);
        
        const draggedIndex = tasks.findIndex(t => t.id === draggedId);
        const targetIndex = tasks.findIndex(t => t.id === targetId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
            const [removed] = tasks.splice(draggedIndex, 1);
            tasks.splice(targetIndex, 0, removed);
            saveData();
            renderTasks();
        }
    }

    return false;
}

// Format date
function formatDate(dateString) {
    // Parse date correctly to avoid timezone offset
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

    if (dateOnly.getTime() === todayOnly.getTime()) {
        return 'Today';
    } else if (dateOnly.getTime() === tomorrowOnly.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

// Get priority icon
function getPriorityIcon(priority) {
    const icons = {
        high: 'alert-circle',
        medium: 'circle',
        low: 'minus-circle'
    };
    return icons[priority] || 'circle';
}

// Format date to YYYY-MM-DD string (local timezone)
function formatDateToString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Update statistics
function updateStats() {
    const today = formatDateToString(new Date());
    const todayTasks = tasks.filter(task => task.dueDate === today);
    const completedTodayCount = todayTasks.filter(task => task.completed).length;
    const totalToday = todayTasks.length;

    // Progress
    const progress = totalToday > 0 ? Math.round((completedTodayCount / totalToday) * 100) : 0;
    progressBar.style.width = `${progress}%`;
    progressValue.textContent = `${progress}%`;

    // Completed today
    completedToday.textContent = `${completedTodayCount} / ${totalToday}`;

    // Total tasks
    totalTasks.textContent = tasks.length;
}

// Check if all tasks completed
function checkAllTasksCompleted() {
    const today = formatDateToString(new Date());
    const todayTasks = tasks.filter(task => task.dueDate === today);
    
    if (todayTasks.length > 0 && todayTasks.every(task => task.completed)) {
        triggerConfetti();
    }
}

// Confetti animation
function triggerConfetti() {
    const colors = ['#6366f1', '#10b981', '#ec4899', '#f59e0b', '#3b82f6'];
    const confettiCount = 60;

    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.top = '-10px';
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.animation = 'confetti-fall 3s linear forwards';
            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), 3000);
        }, i * 30);
    }
}

// Display random quote
function displayQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    dailyQuote.textContent = randomQuote;
}

// Toggle theme
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    themeToggle.innerHTML = newTheme === 'dark' 
        ? '<i data-lucide="sun"></i>' 
        : '<i data-lucide="moon"></i>';
    
    localStorage.setItem('focusflow_theme', newTheme);
    lucide.createIcons();
}

// Load theme
function loadTheme() {
    const savedTheme = localStorage.getItem('focusflow_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.innerHTML = savedTheme === 'dark' 
        ? '<i data-lucide="sun"></i>' 
        : '<i data-lucide="moon"></i>';
}

// Switch view
function switchView(view) {
    currentView = view;

    // Update button states
    [focusModeBtn, allTasksBtn, calendarBtn].forEach(btn => btn.classList.remove('active'));

    if (view === 'focus') {
        focusModeBtn.classList.add('active');
        app.classList.add('focus-mode');
        viewTitle.textContent = "Today's Tasks";
        tasksView.style.display = 'block';
        calendarView.style.display = 'none';
    } else if (view === 'calendar') {
        calendarBtn.classList.add('active');
        app.classList.remove('focus-mode');
        tasksView.style.display = 'none';
        calendarView.style.display = 'block';
        renderCalendar();
    } else {
        allTasksBtn.classList.add('active');
        app.classList.remove('focus-mode');
        viewTitle.textContent = 'All Tasks';
        tasksView.style.display = 'block';
        calendarView.style.display = 'none';
    }

    renderTasks();
    lucide.createIcons();
}

// Calendar functions
function renderCalendar() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    currentMonthEl.textContent = currentMonth.toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    const firstDayIndex = firstDay.getDay();
    const lastDayDate = lastDay.getDate();
    const prevLastDayDate = prevLastDay.getDate();

    calendarGrid.innerHTML = '';

    // Day headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendarGrid.appendChild(dayHeader);
    });

    // Previous month days
    for (let i = firstDayIndex; i > 0; i--) {
        const day = createCalendarDay(
            prevLastDayDate - i + 1, 
            new Date(year, month - 1, prevLastDayDate - i + 1),
            true
        );
        calendarGrid.appendChild(day);
    }

    // Current month days
    for (let i = 1; i <= lastDayDate; i++) {
        const day = createCalendarDay(i, new Date(year, month, i), false);
        calendarGrid.appendChild(day);
    }

    // Next month days
    const remainingDays = 42 - (firstDayIndex + lastDayDate);
    for (let i = 1; i <= remainingDays; i++) {
        const day = createCalendarDay(i, new Date(year, month + 1, i), true);
        calendarGrid.appendChild(day);
    }

    lucide.createIcons();
}

function createCalendarDay(dayNumber, date, otherMonth) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    
    if (otherMonth) {
        dayEl.classList.add('other-month');
    }

    const today = new Date();
    // Fix: Use local date string instead of ISO to avoid timezone offset issues
    const dateString = formatDateToString(date);
    const todayString = formatDateToString(today);
    
    if (dateString === todayString) {
        dayEl.classList.add('today');
    }

    if (selectedCalendarDate === dateString) {
        dayEl.classList.add('selected');
    }

    const dayTasks = tasks.filter(task => task.dueDate === dateString);

    // Create task dots with tooltips
    const taskDotsHTML = dayTasks.slice(0, 3).map(task => 
        `<div class="calendar-task-dot ${task.priority}" title="${escapeHtml(task.text)} (${task.priority} priority)"></div>`
    ).join('');

    dayEl.innerHTML = `
        <div class="calendar-day-number">${dayNumber}</div>
        <div class="calendar-day-tasks">
            ${taskDotsHTML}
            ${dayTasks.length > 3 ? `<div class="calendar-task-more" title="${dayTasks.length - 3} more task(s)">+${dayTasks.length - 3}</div>` : ''}
        </div>
    `;

    dayEl.addEventListener('click', () => {
        selectedCalendarDate = dateString;
        renderCalendar();
        showDayTasks(dateString);
    });

    return dayEl;
}

function showDayTasks(dateString) {
    // Parse date correctly to avoid timezone offset
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    
    selectedDayTitle.textContent = date.toLocaleDateString('en-US', { 
        weekday: 'long',
        month: 'long', 
        day: 'numeric',
        year: 'numeric'
    });

    const dayTasks = tasks.filter(task => task.dueDate === dateString);

    if (dayTasks.length === 0) {
        dayTasksContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">No tasks for this day</p>';
        return;
    }

    dayTasksContainer.innerHTML = '';
    dayTasks.forEach((task, index) => {
        const taskElement = createTaskElement(task, index);
        dayTasksContainer.appendChild(taskElement);
    });

    lucide.createIcons();
}

function changeMonth(direction) {
    currentMonth.setMonth(currentMonth.getMonth() + direction);
    renderCalendar();
}

// Make functions globally accessible
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.editTask = editTask;

// Add confetti animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes confetti-fall {
        to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
