document.addEventListener('DOMContentLoaded', function () {
    // Check if we're on the index page or post page
    if (document.getElementById('blog-posts')) {
        // Index page functionality
        setupIndexPage();
    } else if (document.getElementById('full-post')) {
        // Single post page functionality
        setupPostPage();
    }
});

function setupIndexPage() {
    // Get DOM elements
    const toggleFormBtn = document.getElementById('toggle-form');
    const addPostForm = document.getElementById('add-post-form');
    const postForm = document.getElementById('post-form');
    const blogPostsContainer = document.getElementById('blog-posts');

    // Toggle form visibility
    toggleFormBtn.addEventListener('click', function () {
        addPostForm.classList.toggle('hidden');
        toggleFormBtn.textContent = addPostForm.classList.contains('hidden')
            ? 'Add New Post'
            : 'Cancel';
    });

    // Handle form submission
    postForm.addEventListener('submit', function (e) {
        e.preventDefault();

        // Get form values
        const title = document.getElementById('post-title').value;
        const date = document.getElementById('post-date').value;
        const category = document.getElementById('post-category').value;
        const content = document.getElementById('post-content').value;

        // Generate a unique ID for the post
        const postId = Date.now();

        // Format date
        const formattedDate = formatDate(date);

        // Create new post element
        const newPost = document.createElement('article');
        newPost.className = 'post';
        newPost.dataset.postId = postId;
        newPost.innerHTML = `
      <div class="post-meta">
        <span class="post-date">${formattedDate}</span>
        <span class="post-category">${category}</span>
      </div>
      <h2 class="post-title">
        <a href="post.html?id=${postId}">${title}</a>
      </h2>
      <p class="post-excerpt">
        ${content.substring(0, 100)}${content.length > 100 ? '...' : ''}
      </p>
      <a href="post.html?id=${postId}" class="read-more">Read More</a>
    `;

        // Add new post to the top of the blog posts
        blogPostsContainer.insertBefore(newPost, blogPostsContainer.firstChild);

        // Save post to localStorage
        savePostToStorage({
            id: postId,
            title,
            date: formattedDate,
            category,
            content
        });

        // Reset form
        postForm.reset();
        addPostForm.classList.add('hidden');
        toggleFormBtn.textContent = 'Add New Post';

        // Show success message
        alert('Post published successfully!');
    });

    // Helper function to format date
    function formatDate(dateString) {
        if (!dateString) return '';

        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', options);
    }

    // Set default date to today
    document.getElementById('post-date').valueAsDate = new Date();
}

function setupPostPage() {
    // Get the post ID from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');

    if (!postId) {
        document.getElementById('full-post').innerHTML = `
      <h1>Post Not Found</h1>
      <p>The requested post could not be found.</p>
      <a href="index.html" class="back-to-blog">← Back to Blog</a>
    `;
        return;
    }

    // Try to load the post from localStorage
    const post = getPostFromStorage(postId);

    if (post) {
        // Display the post
        document.querySelector('.post-date').textContent = post.date;
        document.querySelector('.post-category').textContent = post.category;
        document.querySelector('.post-title').textContent = post.title;
        document.querySelector('.post-content').innerHTML = `
      <p>${post.content.replace(/\n/g, '</p><p>')}</p>
    `;
    } else {
        // Post not found
        document.getElementById('full-post').innerHTML = `
      <h1>Post Not Found</h1>
      <p>The requested post could not be found.</p>
      <a href="index.html" class="back-to-blog">← Back to Blog</a>
    `;
    }
}

// Storage functions
function savePostToStorage(post) {
    let posts = JSON.parse(localStorage.getItem('blogPosts')) || [];
    posts.unshift(post); // Add new post at the beginning
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function getPostFromStorage(postId) {
    const posts = JSON.parse(localStorage.getItem('blogPosts')) || [];
    return posts.find(post => post.id == postId);
}