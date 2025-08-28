// Flash Image Preview - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }
    
    // Smooth scrolling for anchor links
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Image lazy loading
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
    
    // FAQ Toggle functionality
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('h3');
        const answer = item.querySelector('p');
        
        if (question && answer) {
            question.style.cursor = 'pointer';
            question.addEventListener('click', function() {
                const isOpen = answer.style.display === 'block';
                answer.style.display = isOpen ? 'none' : 'block';
                question.classList.toggle('active');
            });
            
            // Initially hide answers
            answer.style.display = 'none';
        }
    });
    
    // Scroll to top functionality
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '↑';
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        font-size: 18px;
        cursor: pointer;
        display: none;
        z-index: 1000;
        transition: all 0.3s ease;
    `;
    
    document.body.appendChild(scrollToTopBtn);
    
    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Show/hide scroll to top button
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.style.display = 'block';
        } else {
            scrollToTopBtn.style.display = 'none';
        }
    });
    
    // Image viewer functionality for gallery images
    const galleryImages = document.querySelectorAll('.gallery img, .tool-item img, .game-preview img');
    galleryImages.forEach(img => {
        img.style.cursor = 'pointer';
        img.addEventListener('click', function() {
            openImageModal(this.src, this.alt);
        });
    });
    
    function openImageModal(src, alt) {
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            cursor: pointer;
        `;
        
        const img = document.createElement('img');
        img.src = src;
        img.alt = alt;
        img.style.cssText = `
            max-width: 90%;
            max-height: 90%;
            object-fit: contain;
            border-radius: 8px;
        `;
        
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            background: none;
            border: none;
            color: white;
            font-size: 30px;
            cursor: pointer;
        `;
        
        modal.appendChild(img);
        modal.appendChild(closeBtn);
        document.body.appendChild(modal);
        
        // Close modal events
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
        
        closeBtn.addEventListener('click', function() {
            document.body.removeChild(modal);
        });
        
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && document.body.contains(modal)) {
                document.body.removeChild(modal);
            }
        });
    }
    
    // Performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', function() {
            const loadTime = performance.now();
            console.log('Page loaded in:', Math.round(loadTime), 'ms');
            
            // Send analytics if needed
            if (typeof gtag !== 'undefined') {
                gtag('event', 'page_load_time', {
                    value: Math.round(loadTime),
                    custom_parameter: 'flash_image_preview'
                });
            }
        });
    }
    
    // Service Worker registration for offline functionality
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('Service Worker registered with scope:', registration.scope);
            })
            .catch(function(error) {
                console.log('Service Worker registration failed:', error);
            });
    }
});

// Flash Image Preview Core Functions
class FlashImagePreview {
    constructor(container, options = {}) {
        this.container = typeof container === 'string' ? document.querySelector(container) : container;
        this.options = {
            autoPlay: false,
            showControls: true,
            enableZoom: true,
            enableFullscreen: true,
            transitionDuration: 300,
            ...options
        };
        this.currentIndex = 0;
        this.images = [];
        this.init();
    }
    
    init() {
        if (!this.container) return;
        
        this.createViewer();
        this.bindEvents();
        this.loadImages();
    }
    
    createViewer() {
        this.container.innerHTML = `
            <div class="flash-preview-viewer">
                <div class="preview-main">
                    <img class="preview-image" alt="Preview">
                    <div class="preview-loading">Loading...</div>
                </div>
                <div class="preview-controls">
                    <button class="btn-prev">Previous</button>
                    <button class="btn-play">Play</button>
                    <button class="btn-next">Next</button>
                    <button class="btn-fullscreen">Fullscreen</button>
                </div>
            </div>
        `;
        
        this.viewer = this.container.querySelector('.flash-preview-viewer');
        this.previewImage = this.viewer.querySelector('.preview-image');
        this.loading = this.viewer.querySelector('.preview-loading');
        this.controls = this.viewer.querySelector('.preview-controls');
    }
    
    bindEvents() {
        const btnPrev = this.controls.querySelector('.btn-prev');
        const btnNext = this.controls.querySelector('.btn-next');
        const btnPlay = this.controls.querySelector('.btn-play');
        const btnFullscreen = this.controls.querySelector('.btn-fullscreen');
        
        btnPrev.addEventListener('click', () => this.previousImage());
        btnNext.addEventListener('click', () => this.nextImage());
        btnPlay.addEventListener('click', () => this.toggleAutoPlay());
        btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.viewer.classList.contains('active')) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    this.previousImage();
                    break;
                case 'ArrowRight':
                    this.nextImage();
                    break;
                case ' ':
                    e.preventDefault();
                    this.toggleAutoPlay();
                    break;
                case 'f':
                case 'F11':
                    e.preventDefault();
                    this.toggleFullscreen();
                    break;
            }
        });
        
        // Touch/swipe support
        let startX = 0;
        this.previewImage.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });
        
        this.previewImage.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const diff = startX - endX;
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.nextImage();
                } else {
                    this.previousImage();
                }
            }
        });
    }
    
    loadImages() {
        const imageElements = this.container.querySelectorAll('img[data-preview]');
        this.images = Array.from(imageElements).map(img => ({
            src: img.dataset.preview || img.src,
            alt: img.alt,
            title: img.title
        }));
        
        if (this.images.length > 0) {
            this.displayImage(0);
        }
    }
    
    displayImage(index) {
        if (index < 0 || index >= this.images.length) return;
        
        this.currentIndex = index;
        this.loading.style.display = 'block';
        this.previewImage.style.opacity = '0';
        
        const image = new Image();
        image.onload = () => {
            this.previewImage.src = image.src;
            this.previewImage.alt = this.images[index].alt;
            this.previewImage.style.opacity = '1';
            this.loading.style.display = 'none';
        };
        image.src = this.images[index].src;
    }
    
    nextImage() {
        const nextIndex = (this.currentIndex + 1) % this.images.length;
        this.displayImage(nextIndex);
    }
    
    previousImage() {
        const prevIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
        this.displayImage(prevIndex);
    }
    
    toggleAutoPlay() {
        const playBtn = this.controls.querySelector('.btn-play');
        
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
            playBtn.textContent = 'Play';
        } else {
            this.autoPlayInterval = setInterval(() => {
                this.nextImage();
            }, 3000);
            playBtn.textContent = 'Pause';
        }
    }
    
    toggleFullscreen() {
        if (this.viewer.classList.contains('fullscreen')) {
            this.exitFullscreen();
        } else {
            this.enterFullscreen();
        }
    }
    
    enterFullscreen() {
        this.viewer.classList.add('fullscreen');
        if (this.viewer.requestFullscreen) {
            this.viewer.requestFullscreen();
        }
    }
    
    exitFullscreen() {
        this.viewer.classList.remove('fullscreen');
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// Initialize Flash Image Preview on elements with data-flash-preview attribute
window.addEventListener('DOMContentLoaded', function() {
    const previewContainers = document.querySelectorAll('[data-flash-preview]');
    previewContainers.forEach(container => {
        new FlashImagePreview(container);
    });
});

// Utility functions for flash image preview
const FlashPreviewUtils = {
    // Optimize image loading
    preloadImage: function(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    },
    
    // Get optimal image size
    getOptimalSize: function(originalWidth, originalHeight, maxWidth, maxHeight) {
        const aspectRatio = originalWidth / originalHeight;
        let width = originalWidth;
        let height = originalHeight;
        
        if (width > maxWidth) {
            width = maxWidth;
            height = width / aspectRatio;
        }
        
        if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
        }
        
        return { width: Math.round(width), height: Math.round(height) };
    },
    
    // Format file size
    formatFileSize: function(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
};