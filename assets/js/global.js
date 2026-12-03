const lenis = new Lenis({
  duration: 1.5,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: 'vertical',
  smoothWheel: true,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// ============================================================
// 1. FOOD DATA (12 items with categories)
// ============================================================
const foodItems = [
    {
        id: 1,
        name: "Classic Beef Burger",
        price: "Rs. 450",
        rating: "★★★★☆",
        category: "burgers",
        image: "assets/content/img/burger-1.jpg",
    },
    {
        id: 2,
        name: "Cheese Burger Deluxe",
        price: "Rs. 550",
        rating: "★★★★★",
        category: "burgers",
        image: "assets/content/img/burger-2.jpg",
    },
    {
        id: 3,
        name: "Chicken Burger",
        price: "Rs. 400",
        rating: "★★★★☆",
        category: "burgers",
        image: "assets/content/img/burger-3.jpg",
    },
    {
        id: 4,
        name: "Pepperoni Pizza",
        price: "Rs. 800",
        rating: "★★★★★",
        category: "pizza",
        image: "assets/content/img/pizza-1.jpg",
    },
    {
        id: 5,
        name: "Margherita Pizza",
        price: "Rs. 700",
        rating: "★★★★☆",
        category: "pizza",
        image: "assets/content/img/pizza-2.jpg",
    },
    {
        id: 6,
        name: "BBQ Chicken Pizza",
        price: "Rs. 900",
        rating: "★★★★☆",
        category: "pizza",
        image: "assets/content/img/pizza-3.jpg",
    },
    {
        id: 7,
        name: "Classic Hotdog",
        price: "Rs. 300",
        rating: "★★★★☆",
        category: "hotdogs",
        image: "assets/content/img/hotdog-1.jpg",
    },
    {
        id: 8,
        name: "Cheese Hotdog",
        price: "Rs. 350",
        rating: "★★★★★",
        category: "hotdogs",
        image: "assets/content/img/hotdog-2.jpg",
    },
    {
        id: 9,
        name: "Chicken Biryani",
        price: "Rs. 450",
        rating: "★★★★★",
        category: "biryani",
        image: "assets/content/img/biryani-1.jpg",
    },
    {
        id: 10,
        name: "Mutton Biryani",
        price: "Rs. 650",
        rating: "★★★★☆",
        category: "biryani",
        image: "assets/content/img/biryani-2.jpg",
    },
    {
        id: 11,
        name: "BBQ Platter",
        price: "Rs. 1,200",
        rating: "★★★★★",
        category: "bbq",
        image: "assets/content/img/bbq-1.jpg",
    },
    {
        id: 12,
        name: "Seekh Kabab Platter",
        price: "Rs. 1,000",
        rating: "★★★★☆",
        category: "bbq",
        image: "assets/content/img/bbq-2.jpg",
    },
];

// ============================================================
// 2. RENDER FUNCTION – Creates slide HTML for given items
// ============================================================
function renderSlides(items) {
    return items.map(item => `
        <div class="swiper-slide" data-category="${item.category}">
            <div class="food-card text-center bg_primary p-3 rounded-3 shadow-sm">
                <img src="${item.image}" alt="${item.name}" class="img-fluid rounded-3" style="height: 180px; width: 100%; object-fit: cover;">
                <h4 class="font-pri fw-bold mt-3 text_secondary">${item.name}</h4>
                <div class="rating text_secondary mb-2">${item.rating}</div>
                <p class="font-sec fs-5 fw-bold text-white">${item.price}</p>
            </div>
        </div>
    `).join('');
}

// ============================================================
// 3. INITIALIZE SWIPER
// ============================================================
let swiperInstance = null;

function initSwiper() {
    if (swiperInstance) {
        swiperInstance.destroy(true, true);
    }

    swiperInstance = new Swiper('.foodSwiper', {
        slidesPerView: 4,
        spaceBetween: 20,
        loop: true,
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },
        speed: 600,
        grabCursor: true,
        breakpoints: {
            320: { slidesPerView: 1, spaceBetween: 10 },
            576: { slidesPerView: 2, spaceBetween: 15 },
            768: { slidesPerView: 2, spaceBetween: 15 },
            992: { slidesPerView: 3, spaceBetween: 20 },
            1200: { slidesPerView: 4, spaceBetween: 20 },
        },
        navigation: false,
        pagination: false,
    });
}

// ============================================================
// 4. FILTER FUNCTION – Updates slider based on category
// ============================================================
function filterCategory(category) {
    const wrapper = document.getElementById('sliderWrapper');
    
    let filteredItems;
    if (category === 'all') {
        filteredItems = foodItems;
    } else {
        filteredItems = foodItems.filter(item => item.category === category);
    }

    // If no items match, show a message
    if (filteredItems.length === 0) {
        wrapper.innerHTML = `
            <div class="swiper-slide">
                <div class="text-center py-5">
                    <p class="font-sec fs-4 text-secondary">No items found in this category.</p>
                </div>
            </div>
        `;
    } else {
        wrapper.innerHTML = renderSlides(filteredItems);
    }

    // Re-initialize swiper with new slides
    initSwiper();

    // Update active category styling
    document.querySelectorAll('.categoryLink').forEach(link => {
        link.classList.remove('active-category');
        link.style.color = '#2D2D2D';
        if (link.dataset.category === category) {
            link.classList.add('active-category');
            link.style.color = '#E8751A';
        }
    });
}

// ============================================================
// 5. EVENT LISTENERS – Category clicks
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    // Render all items initially
    const wrapper = document.getElementById('sliderWrapper');
    wrapper.innerHTML = renderSlides(foodItems);
    
    // Initialize Swiper
    initSwiper();

    // Category click handlers
    document.querySelectorAll('.categoryLink').forEach(link => {
        link.addEventListener('click', function() {
            const category = this.dataset.category;
            filterCategory(category);
        });
    });
});