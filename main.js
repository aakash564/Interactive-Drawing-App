// Drawing App Implementation

// DOM Elements
const canvas = document.getElementById('drawingCanvas');
const colorPicker = document.getElementById('colorPicker');
const sizeSlider = document.getElementById('sizeSlider');
const currentSizeSpan = document.getElementById('currentSize');
const clearButton = document.getElementById('clearButton');

// Canvas Context
let ctx;

// Drawing State
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentBrushSize = 10;
let currentBrushColor = '#000000';

/**
 * Ensures the canvas size matches its CSS size (and handles retina scaling).
 */
function resizeCanvas() {
    // Get the CSS size
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    // Set actual canvas resolution based on CSS size and DPI
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    ctx.scale(dpr, dpr);
    
    // After resizing, ensure the context properties are reapplied
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = currentBrushColor;
    ctx.lineWidth = currentBrushSize;
}

/**
 * Starts the drawing process.
 * @param {Event} e - Mouse or Touch event.
 */
function startDrawing(e) {
    // Check for primary button (mouse) or touch start
    if (e.buttons === 1 || e.type === 'touchstart') {
        isDrawing = true;
        
        // Determine coordinates based on event type
        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);

        // Calculate coordinates relative to canvas
        const rect = canvas.getBoundingClientRect();
        [lastX, lastY] = [
            clientX - rect.left, 
            clientY - rect.top
        ];
        
        // Draw a dot if the user just clicked/tapped without moving
        drawLine(lastX, lastY); 
    }
}

/**
 * Draws a line segment.
 * @param {Event} e - Mouse or Touch event.
 */
function draw(e) {
    if (!isDrawing) return;
    
    // Prevent default touch behavior (like scrolling)
    if (e.cancelable && e.type.startsWith('touch')) e.preventDefault();

    // Determine coordinates based on event type
    const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
    const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
    
    // Calculate coordinates relative to canvas
    const rect = canvas.getBoundingClientRect();
    const currentX = clientX - rect.left;
    const currentY = clientY - rect.top;

    drawLine(currentX, currentY);

    // Update last position
    [lastX, lastY] = [currentX, currentY];
}

/**
 * Stops the drawing process.
 */
function stopDrawing() {
    isDrawing = false;
    ctx.beginPath(); // Reset path after lifting the brush
}

/**
 * Low-level function to draw a line segment on the canvas context.
 * @param {number} x - Target X coordinate.
 * @param {number} y - Target Y coordinate.
 */
function drawLine(x, y) {
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
}

/**
 * Clears the entire canvas.
 */
function clearCanvas() {
    // Clear the canvas, respecting DPR scaling if applied
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
}

/**
 * Handles control changes (color, size).
 */
function handleControls() {
    currentBrushColor = colorPicker.value;
    ctx.strokeStyle = currentBrushColor;
    
    currentBrushSize = parseInt(sizeSlider.value, 10);
    ctx.lineWidth = currentBrushSize;
    currentSizeSpan.textContent = currentBrushSize;
}

/**
 * Initializes the drawing application.
 */
function initialize() {
    if (!canvas.getContext) {
        alert('Your browser does not support Canvas!');
        return;
    }
    
    ctx = canvas.getContext('2d');

    // 1. Setup Initial State & Resizing
    // We set up the initial size and listen for window resize events
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    handleControls(); // Set initial context properties

    // 2. Setup Controls
    colorPicker.addEventListener('input', handleControls);
    sizeSlider.addEventListener('input', handleControls);
    clearButton.addEventListener('click', clearCanvas);

    // 3. Setup Mouse/Pointer Events (Desktop)
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    // 4. Setup Touch Events (Mobile)
    // Using {passive: false} only for touchmove to allow preventDefault to function
    canvas.addEventListener('touchstart', startDrawing);
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);
    canvas.addEventListener('touchcancel', stopDrawing);
}

document.addEventListener('DOMContentLoaded', initialize);
