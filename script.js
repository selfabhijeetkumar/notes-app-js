/**
 * ========================================
 * Simple Notes App - JavaScript
 * Pure Vanilla JS - No Frameworks
 * ========================================
 */

// ========================================
// Global Variables
// ========================================
const NOTES_KEY = 'simple-notes-app-data'; // localStorage key
let notes = []; // Array to store all notes

// ========================================
// DOM Elements
// ========================================
const noteForm = document.getElementById('note-form');
const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
const formError = document.getElementById('form-error');
const notesGrid = document.getElementById('notes-grid');
const notesCount = document.getElementById('notes-count');
const searchInput = document.getElementById('search-input');
const noNotesMessage = document.getElementById('no-notes-message');
const noResultsMessage = document.getElementById('no-results-message');

// ========================================
// Utility Functions
// ========================================

/**
 * Generate a unique ID for each note
 * Uses crypto.randomUUID() if available, falls back to timestamp + random
 * @returns {string} Unique identifier
 */
function generateId() {
    // Try using crypto.randomUUID() (modern browsers)
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback: timestamp + random number
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Format date timestamp to readable string
 * @param {number} timestamp - Date timestamp in milliseconds
 * @returns {string} Formatted date string
 */
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

// ========================================
// Storage Functions
// ========================================

/**
 * Save notes array to localStorage
 * Persists all notes under a single key
 */
function saveNotes() {
    try {
        localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch (error) {
        console.error('Error saving notes to localStorage:', error);
    }
}

/**
 * Load notes from localStorage on page load
 * @returns {Array} Array of note objects
 */
function loadNotes() {
    try {
        const storedNotes = localStorage.getItem(NOTES_KEY);
        if (storedNotes) {
            notes = JSON.parse(storedNotes);
        }
    } catch (error) {
        console.error('Error loading notes from localStorage:', error);
        notes = [];
    }
    return notes;
}

// ========================================
// Note Operations
// ========================================

/**
 * Add a new note
 * Validates input, creates note object, saves to storage, updates display
 * @param {string} title - Note title
 * @param {string} content - Note content
 * @returns {boolean} Success status
 */
function addNote(title, content) {
    // Validate inputs
    if (!title.trim() || !content.trim()) {
        return false;
    }

    // Create note object with structure: { id, title, content, date: timestamp }
    const note = {
        id: generateId(),
        title: title.trim(),
        content: content.trim(),
        date: Date.now()
    };

    // Add to beginning of array (newest first)
    notes.unshift(note);

    // Save to localStorage
    saveNotes();

    // Update the display
    displayNotes();

    // Update counter
    updateCounter();

    return true;
}

/**
 * Delete a note by ID
 * Removes from array, saves to storage, updates display
 * @param {string} id - Note ID to delete
 */
function deleteNote(id) {
    // Find the note card element
    const noteCard = document.querySelector(`[data-id="${id}"]`);
    
    if (noteCard) {
        // Add deleting animation
        noteCard.classList.add('deleting');
        
        // Wait for animation to complete before removing
        setTimeout(() => {
            // Filter out the note with the matching ID
            notes = notes.filter(note => note.id !== id);
            
            // Save to localStorage
            saveNotes();
            
            // Update the display
            displayNotes();
            
            // Update counter
            updateCounter();
        }, 300);
    }
}

/**
 * Delete a note with confirmation
 * @param {string} id - Note ID to delete
 */
function deleteNoteWithConfirmation(id) {
    // Show confirmation dialog
    const confirmed = confirm('Are you sure you want to delete this note?');
    
    if (confirmed) {
        deleteNote(id);
    }
}

// ========================================
// Display Functions
// ========================================

/**
 * Create a note card element
 * @param {Object} note - Note object with id, title, content, date
 * @returns {HTMLElement} Note card element
 */
function createNoteElement(note) {
    // Create card container
    const card = document.createElement('article');
    card.className = 'note-card adding';
    card.setAttribute('data-id', note.id);
    card.setAttribute('role', 'article');
    card.setAttribute('aria-label', `Note: ${note.title}`);

    // Create title element
    const title = document.createElement('h2');
    title.className = 'note-title';
    title.textContent = note.title;

    // Create content preview
    const content = document.createElement('p');
    content.className = 'note-content';
    content.textContent = note.content;
    content.setAttribute('title', note.content); // Show full content on hover

    // Create date element
    const date = document.createElement('p');
    date.className = 'note-date';
    date.textContent = formatDate(note.date);

    // Create delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', `Delete note: ${note.title}`);
    deleteBtn.addEventListener('click', () => deleteNoteWithConfirmation(note.id));

    // Append all elements to card
    card.appendChild(title);
    card.appendChild(content);
    card.appendChild(date);
    card.appendChild(deleteBtn);

    return card;
}

/**
 * Display all notes in the grid
 * Shows newest first
 * @param {Array} notesToDisplay - Optional array of notes to display (for search)
 */
function displayNotes(notesToDisplay = null) {
    // Clear existing notes from grid
    notesGrid.innerHTML = '';

    // Use provided notes or use all notes
    const notesToRender = notesToDisplay !== null ? notesToDisplay : notes;

    // Check if there are notes to display
    if (notesToRender.length === 0) {
        // Show appropriate empty message
        if (searchInput.value.trim() !== '') {
            // Search is active and no results
            noNotesMessage.classList.add('hidden');
            noResultsMessage.classList.remove('hidden');
        } else {
            // No notes at all
            noNotesMessage.classList.remove('hidden');
            noResultsMessage.classList.add('hidden');
        }
        return;
    }

    // Hide empty messages
    noNotesMessage.classList.add('hidden');
    noResultsMessage.classList.add('hidden');

    // Create and append note cards (newest first - already in correct order)
    notesToRender.forEach(note => {
        const noteElement = createNoteElement(note);
        notesGrid.appendChild(noteElement);
    });
}

/**
 * Update the notes counter display
 */
function updateCounter() {
    const count = notes.length;
    notesCount.textContent = `Total Notes: ${count}`;
}

// ========================================
// Search Functions
// ========================================

/**
 * Search notes by title or content
 * Real-time filtering as user types
 * @param {string} searchTerm - Search query
 * @returns {Array} Filtered notes array
 */
function searchNotes(searchTerm) {
    // If search is empty, return all notes
    if (!searchTerm.trim()) {
        return notes;
    }

    // Convert search term to lowercase for case-insensitive comparison
    const term = searchTerm.toLowerCase().trim();

    // Filter notes by title or content
    const filteredNotes = notes.filter(note => {
        const titleMatch = note.title.toLowerCase().includes(term);
        const contentMatch = note.content.toLowerCase().includes(term);
        return titleMatch || contentMatch;
    });

    return filteredNotes;
}

/**
 * Handle search input change
 */
function handleSearch() {
    const searchTerm = searchInput.value;
    const filteredNotes = searchNotes(searchTerm);
    displayNotes(filteredNotes);
}

// ========================================
// Form Handling
// ========================================

/**
 * Validate note input
 * @param {string} title - Note title
 * @param {string} content - Note content
 * @returns {string|null} Error message or null if valid
 */
function validateNoteInput(title, content) {
    if (!title.trim()) {
        return 'Please enter a note title.';
    }
    if (!content.trim()) {
        return 'Please enter note content.';
    }
    return null;
}

/**
 * Handle form submission
 * @param {Event} event - Form submit event
 */
function handleFormSubmit(event) {
    // Prevent default form submission
    event.preventDefault();

    // Get input values
    const title = noteTitle.value;
    const content = noteContent.value;

    // Validate input
    const error = validateNoteInput(title, content);
    
    if (error) {
        // Show error message
        formError.textContent = error;
        return;
    }

    // Clear error message
    formError.textContent = '';

    // Add the note
    const success = addNote(title, content);

    if (success) {
        // Clear form inputs
        noteTitle.value = '';
        noteContent.value = '';
        
        // Focus back on title for quick entry
        noteTitle.focus();
    }
}

/**
 * Handle Enter key in form inputs
 * Allows saving note with Enter key (except in textarea)
 * @param {Event} event - Keyboard event
 */
function handleKeyPress(event) {
    // If Enter is pressed in title input, move to content
    if (event.key === 'Enter' && event.target === noteTitle) {
        event.preventDefault();
        noteContent.focus();
    }
}

// ========================================
// Event Listeners
// ========================================

/**
 * Initialize event listeners
 */
function initEventListeners() {
    // Form submission
    noteForm.addEventListener('submit', handleFormSubmit);
    
    // Enter key handling
    noteTitle.addEventListener('keypress', handleKeyPress);
    
    // Search input (real-time filtering)
    searchInput.addEventListener('input', handleSearch);
}

// ========================================
// Initialization
// ========================================

/**
 * Initialize the app on page load
 */
function init() {
    // Load notes from localStorage
    loadNotes();
    
    // Display loaded notes
    displayNotes();
    
    // Update counter
    updateCounter();
    
    // Set up event listeners
    initEventListeners();
}

// ========================================
// Start the App
// ========================================
document.addEventListener('DOMContentLoaded', init);
