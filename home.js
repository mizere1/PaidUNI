document.addEventListener('DOMContentLoaded', () => {
    // --- Image Slider Logic ---
    const slides = document.querySelectorAll('.hero-slide');
    let currentSlide = 0;

    function showNextSlide() {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }

    setInterval(showNextSlide, 7000); // Change image every 7 seconds

    // --- Rotating Quotes Logic ---
    const quotesContainer = document.querySelector('.rotating-quotes');
    const quotes = [
        "\"Education is the most powerful weapon which you can use to change the world.\" - Nelson Mandela",
        "\"The beautiful thing about learning is that no one can take it from you.\" - B.B. King",
        "\"An investment in knowledge pays the best interest.\" - Benjamin Franklin",
        "\"Live as if you were to die tomorrow. Learn as if you were to live forever.\" - Mahatma Gandhi"
    ];
    let currentQuoteIndex = 0;

    function showNextQuote() {
        // Clear the container completely to avoid issues with transitionend events
        quotesContainer.innerHTML = '';

        currentQuoteIndex = (currentQuoteIndex + 1) % quotes.length;
        
        const nextQuote = document.createElement('div');
        nextQuote.classList.add('quote'); // Starts as invisible and below the container
        nextQuote.textContent = quotes[currentQuoteIndex];
        quotesContainer.appendChild(nextQuote);

        // Force a browser reflow. This is a trick to ensure the transition is applied.
        void nextQuote.offsetWidth;

        // Add the 'active' class to trigger the fade-in and slide-up animation
        nextQuote.classList.add('active');
    }
    
    // Initial quote
    showNextQuote();
    
    // Change quote every 5 seconds (must be less than the slide interval)
    setInterval(showNextQuote, 5000);
});
