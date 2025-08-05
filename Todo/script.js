document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const prioritySelect = document.getElementById('priority-select');
    const addBtn = document.getElementById('add-btn');
    const tasksUl = document.getElementById('tasks-ul');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const totalTasksSpan = document.getElementById('total-tasks');
    const completedTasksSpan = document.getElementById('completed-tasks');
    const pendingTasksSpan = document.getElementById('pending-tasks');
    
    // Current date display
    const currentDateEl = document.getElementById('current-date');
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString('en-US', options);
    
    // Tasks array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    
    // Initialize the app
    renderTasks();
    updateStats();
    
    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', filterTasks);
    });
    
    // Functions
    function addTask() {
        const taskText = taskInput.value.trim();
        const priority = prioritySelect.value;
        
        if (taskText) {
            const newTask = {
                id: Date.now(),
                text: taskText,
                priority: priority,
                completed: false,
                createdAt: new Date().toISOString()
            };
            
            tasks.unshift(newTask);
            saveTasks();
            renderTasks();
            updateStats();
            
            // Reset input
            taskInput.value = '';
            taskInput.focus();
            prioritySelect.value = 'medium';
        }
    }
    
    function renderTasks(filter = 'all') {
        tasksUl.innerHTML = '';
        
        let filteredTasks = tasks;
        
        if (filter !== 'all') {
            filteredTasks = tasks.filter(task => task.priority === filter);
        }
        
        if (filteredTasks.length === 0) {
            tasksUl.innerHTML = '<p class="no-tasks">No tasks found. Add a new task to get started!</p>';
            return;
        }
        
        filteredTasks.forEach(task => {
            const taskEl = document.createElement('li');
            taskEl.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;
            taskEl.dataset.id = task.id;
            
            taskEl.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${task.text}</span>
                <span class="task-priority">${capitalizeFirstLetter(task.priority)} Priority</span>
                <div class="task-actions">
                    <button class="edit-btn"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn"><i class="fas fa-trash"></i></button>
                </div>
            `;
            
            tasksUl.appendChild(taskEl);
            
            // Add event listeners to the new elements
            const checkbox = taskEl.querySelector('.task-checkbox');
            const editBtn = taskEl.querySelector('.edit-btn');
            const deleteBtn = taskEl.querySelector('.delete-btn');
            
            checkbox.addEventListener('change', toggleTaskComplete);
            editBtn.addEventListener('click', editTask);
            deleteBtn.addEventListener('click', deleteTask);
        });
    }
    
    function toggleTaskComplete(e) {
        const taskId = parseInt(e.target.closest('.task-item').dataset.id);
        const task = tasks.find(task => task.id === taskId);
        
        if (task) {
            task.completed = e.target.checked;
            saveTasks();
            renderTasks(document.querySelector('.filter-btn.active').dataset.filter);
            updateStats();
        }
    }
    
    function editTask(e) {
        const taskEl = e.target.closest('.task-item');
        const taskId = parseInt(taskEl.dataset.id);
        const task = tasks.find(task => task.id === taskId);
        
        if (task) {
            const newText = prompt('Edit your task:', task.text);
            if (newText !== null && newText.trim() !== '') {
                task.text = newText.trim();
                saveTasks();
                renderTasks(document.querySelector('.filter-btn.active').dataset.filter);
            }
        }
    }
    
    function deleteTask(e) {
        if (confirm('Are you sure you want to delete this task?')) {
            const taskId = parseInt(e.target.closest('.task-item').dataset.id);
            tasks = tasks.filter(task => task.id !== taskId);
            saveTasks();
            renderTasks(document.querySelector('.filter-btn.active').dataset.filter);
            updateStats();
        }
    }
    
    function filterTasks(e) {
        const filter = e.target.dataset.filter;
        
        filterBtns.forEach(btn => {
            btn.classList.remove('active');
        });
        
        e.target.classList.add('active');
        renderTasks(filter);
    }
    
    function updateStats() {
        totalTasksSpan.textContent = tasks.length;
        const completedCount = tasks.filter(task => task.completed).length;
        completedTasksSpan.textContent = completedCount;
        pendingTasksSpan.textContent = tasks.length - completedCount;
    }
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    function capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }
});