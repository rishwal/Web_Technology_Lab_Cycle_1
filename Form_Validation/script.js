document.addEventListener('DOMContentLoaded', function () {
    // Toggle between login and signup forms
    const loginToggle = document.getElementById('login-toggle');
    const signupToggle = document.getElementById('signup-toggle');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    loginToggle.addEventListener('click', function () {
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
        loginToggle.classList.add('active');
        signupToggle.classList.remove('active');
    });

    signupToggle.addEventListener('click', function () {
        signupForm.classList.add('active');
        loginForm.classList.remove('active');
        signupToggle.classList.add('active');
        loginToggle.classList.remove('active');
    });

    // Login form validation
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    const loginEmailError = document.getElementById('login-email-error');
    const loginPasswordError = document.getElementById('login-password-error');

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        let isValid = true;

        // Validate email
        if (!loginEmail.value) {
            loginEmailError.textContent = 'Email is required';
            loginEmailError.style.display = 'block';
            isValid = false;
        } else if (!isValidEmail(loginEmail.value)) {
            loginEmailError.textContent = 'Please enter a valid email';
            loginEmailError.style.display = 'block';
            isValid = false;
        } else {
            loginEmailError.style.display = 'none';
        }

        // Validate password
        if (!loginPassword.value) {
            loginPasswordError.textContent = 'Password is required';
            loginPasswordError.style.display = 'block';
            isValid = false;
        } else if (loginPassword.value.length < 6) {
            loginPasswordError.textContent = 'Password must be at least 6 characters';
            loginPasswordError.style.display = 'block';
            isValid = false;
        } else {
            loginPasswordError.style.display = 'none';
        }

        if (isValid) {
            // Here you would typically send the data to a server
            alert('Login successful!');
            loginForm.reset();
        }
    });

    // Signup form validation
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupConfirmPassword = document.getElementById('signup-confirm-password');
    const signupNameError = document.getElementById('signup-name-error');
    const signupEmailError = document.getElementById('signup-email-error');
    const signupPasswordError = document.getElementById('signup-password-error');
    const signupConfirmPasswordError = document.getElementById('signup-confirm-password-error');

    signupForm.addEventListener('submit', function (e) {
        e.preventDefault();
        let isValid = true;

        // Validate name
        if (!signupName.value) {
            signupNameError.textContent = 'Name is required';
            signupNameError.style.display = 'block';
            isValid = false;
        } else if (signupName.value.length < 3) {
            signupNameError.textContent = 'Name must be at least 3 characters';
            signupNameError.style.display = 'block';
            isValid = false;
        } else {
            signupNameError.style.display = 'none';
        }

        // Validate email
        if (!signupEmail.value) {
            signupEmailError.textContent = 'Email is required';
            signupEmailError.style.display = 'block';
            isValid = false;
        } else if (!isValidEmail(signupEmail.value)) {
            signupEmailError.textContent = 'Please enter a valid email';
            signupEmailError.style.display = 'block';
            isValid = false;
        } else {
            signupEmailError.style.display = 'none';
        }

        // Validate password
        if (!signupPassword.value) {
            signupPasswordError.textContent = 'Password is required';
            signupPasswordError.style.display = 'block';
            isValid = false;
        } else if (signupPassword.value.length < 6) {
            signupPasswordError.textContent = 'Password must be at least 6 characters';
            signupPasswordError.style.display = 'block';
            isValid = false;
        } else {
            signupPasswordError.style.display = 'none';
        }

        // Validate confirm password
        if (!signupConfirmPassword.value) {
            signupConfirmPasswordError.textContent = 'Please confirm your password';
            signupConfirmPasswordError.style.display = 'block';
            isValid = false;
        } else if (signupPassword.value !== signupConfirmPassword.value) {
            signupConfirmPasswordError.textContent = 'Passwords do not match';
            signupConfirmPasswordError.style.display = 'block';
            isValid = false;
        } else {
            signupConfirmPasswordError.style.display = 'none';
        }

        if (isValid) {
            // Here you would typically send the data to a server
            alert('Signup successful!');
            signupForm.reset();
        }
    });

    // Helper function to validate email format
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
});