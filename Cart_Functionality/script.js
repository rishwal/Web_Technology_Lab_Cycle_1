document.addEventListener('DOMContentLoaded', function () {
    // DOM Elements
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.querySelector('.cart-sidebar');
    const closeCart = document.querySelector('.close-cart');
    const overlay = document.querySelector('.overlay');
    const addToCartBtn = document.querySelector('.add-to-cart');
    const quantityInput = document.querySelector('.quantity-input');
    const plusBtn = document.querySelector('.plus');
    const minusBtn = document.querySelector('.minus');
    const colorOptions = document.querySelectorAll('.color-option');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('main-img');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartCount = document.querySelector('.cart-count');
    const subtotalAmount = document.querySelector('.subtotal-amount');
    const checkoutBtn = document.querySelector('.checkout-btn');

    // Cart state
    let cart = [];

    // Product data
    const product = {
        id: 1,
        name: 'Premium Wireless Headphones',
        price: 199.99,
        images: [
            'https://via.placeholder.com/500x500',
            'https://via.placeholder.com/500x500',
            'https://via.placeholder.com/500x500',
            'https://via.placeholder.com/500x500'
        ],
        currentImageIndex: 0,
        selectedColor: 'black'
    };

    // Initialize the page
    function init() {
        // Set up event listeners
        setupEventListeners();
        // Load cart from localStorage if available
        loadCart();
        // Update cart UI
        updateCartUI();
    }

    // Set up all event listeners
    function setupEventListeners() {
        // Cart toggle
        cartIcon.addEventListener('click', toggleCart);
        closeCart.addEventListener('click', toggleCart);
        overlay.addEventListener('click', toggleCart);

        // Quantity controls
        plusBtn.addEventListener('click', increaseQuantity);
        minusBtn.addEventListener('click', decreaseQuantity);
        quantityInput.addEventListener('change', validateQuantity);

        // Color selection
        colorOptions.forEach(option => {
            option.addEventListener('click', selectColor);
        });

        // Thumbnail images
        thumbnails.forEach((thumbnail, index) => {
            thumbnail.addEventListener('click', () => changeMainImage(index));
        });

        // Tabs
        tabBtns.forEach(btn => {
            btn.addEventListener('click', switchTab);
        });

        // Add to cart
        addToCartBtn.addEventListener('click', addToCart);

        // Checkout button
        checkoutBtn.addEventListener('click', checkout);
    }

    // Toggle cart visibility
    function toggleCart() {
        cartSidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.classList.toggle('no-scroll');
    }

    // Quantity functions
    function increaseQuantity() {
        let value = parseInt(quantityInput.value);
        quantityInput.value = value + 1;
    }

    function decreaseQuantity() {
        let value = parseInt(quantityInput.value);
        if (value > 1) {
            quantityInput.value = value - 1;
        }
    }

    function validateQuantity() {
        let value = parseInt(quantityInput.value);
        if (isNaN(value) || value < 1) {
            quantityInput.value = 1;
        }
    }

    // Color selection
    function selectColor(e) {
        colorOptions.forEach(option => {
            option.classList.remove('active');
        });
        this.classList.add('active');
        product.selectedColor = this.dataset.color;
    }

    // Image gallery
    function changeMainImage(index) {
        mainImage.src = product.images[index];
        product.currentImageIndex = index;

        thumbnails.forEach(thumb => {
            thumb.classList.remove('active');
        });
        thumbnails[index].classList.add('active');
    }

    // Tabs functionality
    function switchTab(e) {
        const tabId = this.dataset.tab;

        tabBtns.forEach(btn => {
            btn.classList.remove('active');
        });
        this.classList.add('active');

        tabPanes.forEach(pane => {
            pane.classList.remove('active');
        });
        document.getElementById(tabId).classList.add('active');
    }

    // Cart functionality
    function addToCart() {
        const quantity = parseInt(quantityInput.value);
        const color = product.selectedColor;

        // Check if item already exists in cart with same color
        const existingItemIndex = cart.findIndex(item =>
            item.id === product.id && item.color === color
        );

        if (existingItemIndex !== -1) {
            // Update quantity if item exists
            cart[existingItemIndex].quantity += quantity;
        } else {
            // Add new item to cart
            const cartItem = {
                id: product.id,
                name: product.name,
                price: product.price,
                color: color,
                quantity: quantity,
                image: product.images[0]
            };
            cart.push(cartItem);
        }

        // Save cart and update UI
        saveCart();
        updateCartUI();
        showAddToCartFeedback();
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        saveCart();
        updateCartUI();
    }

    function updateCartItemQuantity(index, newQuantity) {
        if (newQuantity > 0) {
            cart[index].quantity = newQuantity;
        } else {
            cart.splice(index, 1);
        }
        saveCart();
        updateCartUI();
    }

    function updateCartUI() {
        // Update cart count
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;

        // Update cart items list
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p></div>';
            subtotalAmount.textContent = '$0.00';
            return;
        }

        let cartHTML = '';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            cartHTML += `
                <div class="cart-item">
                    <div class="cart-item-img">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-color">Color: ${item.color}</div>
                        <div class="cart-item-quantity">
                            <button class="quantity-down" data-index="${index}">-</button>
                            <input type="number" value="${item.quantity}" min="1" class="item-quantity" data-index="${index}">
                            <button class="quantity-up" data-index="${index}">+</button>
                        </div>
                        <span class="remove-item" data-index="${index}">Remove</span>
                    </div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = cartHTML;
        subtotalAmount.textContent = `$${subtotal.toFixed(2)}`;

        // Add event listeners to dynamically created elements
        document.querySelectorAll('.quantity-down').forEach(btn => {
            btn.addEventListener('click', function () {
                const index = parseInt(this.dataset.index);
                const newQuantity = cart[index].quantity - 1;
                updateCartItemQuantity(index, newQuantity);
            });
        });

        document.querySelectorAll('.quantity-up').forEach(btn => {
            btn.addEventListener('click', function () {
                const index = parseInt(this.dataset.index);
                const newQuantity = cart[index].quantity + 1;
                updateCartItemQuantity(index, newQuantity);
            });
        });

        document.querySelectorAll('.item-quantity').forEach(input => {
            input.addEventListener('change', function () {
                const index = parseInt(this.dataset.index);
                const newQuantity = parseInt(this.value);
                updateCartItemQuantity(index, newQuantity);
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', function () {
                const index = parseInt(this.dataset.index);
                removeFromCart(index);
            });
        });
    }

    function showAddToCartFeedback() {
        const feedback = document.createElement('div');
        feedback.className = 'add-to-cart-feedback';
        feedback.textContent = 'Item added to cart!';
        feedback.style.position = 'fixed';
        feedback.style.bottom = '20px';
        feedback.style.left = '50%';
        feedback.style.transform = 'translateX(-50%)';
        feedback.style.backgroundColor = '#2ecc71';
        feedback.style.color = 'white';
        feedback.style.padding = '10px 20px';
        feedback.style.borderRadius = '4px';
        feedback.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
        feedback.style.zIndex = '1000';
        feedback.style.animation = 'fadeInOut 2.5s ease-in-out';

        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.remove();
        }, 2500);
    }

    function checkout() {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        alert('Proceeding to checkout!');
        // In a real application, this would redirect to a checkout page
    }

    // LocalStorage functions
    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
    }

    // Initialize the page
    init();
});