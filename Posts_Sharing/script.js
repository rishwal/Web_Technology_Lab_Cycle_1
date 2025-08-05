document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const homeLink = document.getElementById('home-link');
    const newPostLink = document.getElementById('new-post-link');
    const myPostsLink = document.getElementById('my-posts-link');
    const homeView = document.getElementById('home-view');
    const newPostView = document.getElementById('new-post-view');
    const myPostsView = document.getElementById('my-posts-view');
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const userDropdown = document.getElementById('user-dropdown');
    const logoutBtn = document.getElementById('logout-btn');
    const authModal = document.getElementById('auth-modal');
    const overlay = document.getElementById('modal-overlay');
    const closeModal = document.querySelector('.close-modal');
    const loginTab = document.getElementById('login-tab');
    const signupTab = document.getElementById('signup-tab');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const postForm = document.getElementById('post-form');
    const cancelPost = document.getElementById('cancel-post');
    const postsContainer = document.getElementById('posts-container');
    const myPostsContainer = document.getElementById('my-posts-container');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');

    // App State
    let currentUser = null;
    let posts = [];
    let myPosts = [];

    // Initialize the app
    function init() {
        loadPosts();
        checkAuthState();
        setupEventListeners();
    }

    // Set up all event listeners
    function setupEventListeners() {
        // Navigation
        homeLink.addEventListener('click', showHomeView);
        newPostLink.addEventListener('click', showNewPostView);
        myPostsLink.addEventListener('click', showMyPostsView);

        // Auth buttons
        loginBtn.addEventListener('click', showLoginModal);
        signupBtn.addEventListener('click', showSignupModal);
        logoutBtn.addEventListener('click', logout);

        // Modal
        closeModal.addEventListener('click', hideAuthModal);
        overlay.addEventListener('click', hideAuthModal);
        loginTab.addEventListener('click', () => switchAuthTab('login'));
        signupTab.addEventListener('click', () => switchAuthTab('signup'));

        // Forms
        loginForm.addEventListener('submit', handleLogin);
        signupForm.addEventListener('submit', handleSignup);
        postForm.addEventListener('submit', handlePostSubmit);
        cancelPost.addEventListener('click', showHomeView);

        // Search
        searchBtn.addEventListener('click', searchPosts);
        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') searchPosts();
        });
    }

    // View management
    function showHomeView() {
        homeView.style.display = 'block';
        newPostView.style.display = 'none';
        myPostsView.style.display = 'none';
        updateActiveNav('home');
        loadPosts();
    }

    function showNewPostView() {
        if (!currentUser) {
            showLoginModal();
            return;
        }
        homeView.style.display = 'none';
        newPostView.style.display = 'block';
        myPostsView.style.display = 'none';
        updateActiveNav('new-post');
        document.getElementById('post-title').value = '';
        document.getElementById('post-content').value = '';
    }

    function showMyPostsView() {
        if (!currentUser) {
            showLoginModal();
            return;
        }
        homeView.style.display = 'none';
        newPostView.style.display = 'none';
        myPostsView.style.display = 'block';
        updateActiveNav('my-posts');
        loadMyPosts();
    }

    function updateActiveNav(active) {
        homeLink.classList.remove('active');
        newPostLink.classList.remove('active');
        myPostsLink.classList.remove('active');

        if (active === 'home') homeLink.classList.add('active');
        if (active === 'new-post') newPostLink.classList.add('active');
        if (active === 'my-posts') myPostsLink.classList.add('active');
    }

    // Auth modal
    function showLoginModal() {
        authModal.style.display = 'block';
        overlay.style.display = 'block';
        switchAuthTab('login');
    }

    function showSignupModal() {
        authModal.style.display = 'block';
        overlay.style.display = 'block';
        switchAuthTab('signup');
    }

    function hideAuthModal() {
        authModal.style.display = 'none';
        overlay.style.display = 'none';
    }

    function switchAuthTab(tab) {
        loginTab.classList.remove('active');
        signupTab.classList.remove('active');
        loginForm.classList.remove('active');
        signupForm.classList.remove('active');

        if (tab === 'login') {
            loginTab.classList.add('active');
            loginForm.classList.add('active');
        } else {
            signupTab.classList.add('active');
            signupForm.classList.add('active');
        }
    }

    // Auth functions
    function handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        // Simple validation
        if (!email || !password) {
            alert('Please fill in all fields');
            return;
        }

        // In a real app, this would be an API call
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            updateAuthUI();
            hideAuthModal();
            showHomeView();
        } else {
            alert('Invalid email or password');
        }
    }

    function handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm').value;

        // Validation
        if (!name || !email || !password || !confirm) {
            alert('Please fill in all fields');
            return;
        }

        if (password !== confirm) {
            alert('Passwords do not match');
            return;
        }

        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userExists = users.some(u => u.email === email);

        if (userExists) {
            alert('Email already registered');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password // In a real app, passwords should be hashed
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Log in the new user
        currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        updateAuthUI();
        hideAuthModal();
        showHomeView();
    }

    function logout() {
        currentUser = null;
        localStorage.removeItem('currentUser');
        updateAuthUI();
        showHomeView();
    }

    function checkAuthState() {
        const user = localStorage.getItem('currentUser');
        if (user) {
            currentUser = JSON.parse(user);
        }
        updateAuthUI();
    }

    function updateAuthUI() {
        if (currentUser) {
            loginBtn.style.display = 'none';
            signupBtn.style.display = 'none';
            userDropdown.style.display = 'flex';
            document.getElementById('username-display').textContent = currentUser.name;
        } else {
            loginBtn.style.display = 'inline-block';
            signupBtn.style.display = 'inline-block';
            userDropdown.style.display = 'none';
        }
    }

    // Post functions
    function handlePostSubmit(e) {
        e.preventDefault();
        const title = document.getElementById('post-title').value;
        const content = document.getElementById('post-content').value;

        if (!title || !content) {
            alert('Please fill in all fields');
            return;
        }

        const newPost = {
            id: Date.now().toString(),
            title,
            content,
            author: currentUser.name,
            authorId: currentUser.id,
            date: new Date().toISOString(),
            excerpt: content.substring(0, 100) + '...'
        };

        // Save post
        const allPosts = JSON.parse(localStorage.getItem('posts')) || [];
        allPosts.unshift(newPost); // Add new post to beginning
        localStorage.setItem('posts', JSON.stringify(allPosts));

        // Update UI
        showHomeView();
        loadPosts();
    }

    function loadPosts() {
        const allPosts = JSON.parse(localStorage.getItem('posts')) || [];
        posts = allPosts;
        renderPosts(posts, postsContainer);
    }

    function loadMyPosts() {
        if (!currentUser) return;
        const allPosts = JSON.parse(localStorage.getItem('posts')) || [];
        myPosts = allPosts.filter(post => post.authorId === currentUser.id);
        renderPosts(myPosts, myPostsContainer, true);
    }

    function renderPosts(postsToRender, container, showDelete = false) {
        if (postsToRender.length === 0) {
            container.innerHTML = '<div class="no-posts">No posts found.</div>';
            return;
        }

        container.innerHTML = '';
        postsToRender.forEach(post => {
            const postEl = document.createElement('div');
            postEl.className = 'post-card';
            postEl.innerHTML = `
                <div class="post-image" style="background-image: url('https://source.unsplash.com/random/300x200/?writing,${Math.floor(Math.random() * 100)}')"></div>
                <div class="post-content">
                    <h3 class="post-title">${post.title}</h3>
                    <p class="post-excerpt">${post.excerpt}</p>
                    <div class="post-meta">
                        <span class="post-author">By ${post.author}</span>
                        <span class="post-date">${formatDate(post.date)}</span>
                    </div>
                    ${showDelete ? `<button class="delete-post" data-id="${post.id}">Delete</button>` : ''}
                </div>
            `;
            container.appendChild(postEl);
        });

        
        if (showDelete) {
            document.querySelectorAll('.delete-post').forEach(btn => {
                btn.addEventListener('click', function () {
                    deletePost(this.dataset.id);
                });
            });
        }
    }

    function deletePost(postId) {
        if (!confirm('Are you sure you want to delete this post?')) return;

        const allPosts = JSON.parse(localStorage.getItem('posts')) || [];
        const updatedPosts = allPosts.filter(post => post.id !== postId);
        localStorage.setItem('posts', JSON.stringify(updatedPosts));

        loadMyPosts();
        loadPosts(); // Update home view if needed
    }

    function searchPosts() {
        const query = searchInput.value.toLowerCase();
        if (!query) {
            loadPosts();
            return;
        }

        const filtered = posts.filter(post =>
            post.title.toLowerCase().includes(query) ||
            post.content.toLowerCase().includes(query) ||
            post.author.toLowerCase().includes(query)
        );

        renderPosts(filtered, postsContainer);
    }

    // Helper functions
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    // Initialize the app
    init();
});