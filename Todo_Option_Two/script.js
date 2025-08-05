document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const taskTime = document.getElementById('task-time');
    const taskPriority = document.getElementById('task-priority');
    const addBtn = document.getElementById('add-btn');
    const tasksContainer = document.getElementById('tasks-container');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const editModal = document.getElementById('edit-modal');
    const editTaskInput = document.getElementById('edit-task-input');
    const editTaskTime = document.getElementById('edit-task-time');
    const editTaskPriority = document.getElementById('edit-task-priority');
    const saveEditBtn = document.getElementById('save-edit-btn');
    const closeBtn = document.querySelector('.close-btn');
    const currentDateEl = document.getElementById('current-date');

    // Current date display
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = now.toLocaleDateString('en-US', options);

    // Initialize tasks array from localStorage or empty array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Current filter
    let currentFilter = 'all';

    // Render tasks based on current filter
    function renderTasks() {
        tasksContainer.innerHTML = '';

        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'all') return true;
            return task.priority === currentFilter;
        });

        if (filteredTasks.length === 0) {
            tasksContainer.innerHTML = '<p class="no-tasks">No tasks found. Add a new task!</p>';
            return;
        }

        filteredTasks.forEach((task, index) => {
            const taskEl = document.createElement('div');
            taskEl.className = `task-card ${task.priority} ${task.completed ? 'completed' : ''}`;
            taskEl.innerHTML = `
                <div class="task-content">
                    <div class="task-title">${task.text}</div>
                    <div class="task-time">${task.time || 'No time set'}</div>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" data-id="${task.id}"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" data-id="${task.id}"><i class="fas fa-trash"></i></button>
                </div>
            `;
            tasksContainer.appendChild(taskEl);
        });

        // Add event listeners to edit and delete buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', handleEdit);
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', handleDelete);
        });
    }

    // Add a new task
    function addTask() {
        const text = taskInput.value.trim();
        const time = taskTime.value;
        const priority = taskPriority.value;

        if (text) {
            const newTask = {
                id: Date.now(),
                text,
                time,
                priority,
                completed: false
            };

            tasks.push(newTask);
            saveTasks();
            taskInput.value = '';
            taskTime.value = '';
            taskPriority.value = 'medium';
            renderTasks();
        }
    }

    // Delete a task
    function handleDelete(e) {
        const id = parseInt(e.currentTarget.getAttribute('data-id'));
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    // Edit a task - open modal
    let currentEditId = null;

    function handleEdit(e) {
        currentEditId = parseInt(e.currentTarget.getAttribute('data-id'));
        const task = tasks.find(task => task.id === currentEditId);

        if (task) {
            editTaskInput.value = task.text;
            editTaskTime.value = task.time;
            editTaskPriority.value = task.priority;
            editModal.style.display = 'block';
        }
    }

    // Save edited task
    function saveEditedTask() {
        const text = editTaskInput.value.trim();
        const time = editTaskTime.value;
        const priority = editTaskPriority.value;

        if (text && currentEditId) {
            tasks = tasks.map(task => {
                if (task.id === currentEditId) {
                    return { ...task, text, time, priority };
                }
                return task;
            });

            saveTasks();
            renderTasks();
            closeModal();
        }
    }

    // Close modal
    function closeModal() {
        editModal.style.display = 'none';
        currentEditId = null;
    }

    // Save tasks to localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Filter tasks
    function filterTasks(e) {
        filterBtns.forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
        currentFilter = e.currentTarget.getAttribute('data-filter');
        renderTasks();
    }

    // Event Listeners
    addBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') addTask();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', filterTasks);
    });

    saveEditBtn.addEventListener('click', saveEditedTask);

    closeBtn.addEventListener('click', closeModal);

    window.addEventListener('click', function (e) {
        if (e.target === editModal) {
            closeModal();
        }
    });

    // Initial render
    renderTasks();
});