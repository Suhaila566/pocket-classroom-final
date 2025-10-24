// js/author.js - Complete code for the Author View

import { loadIndex, saveIndex, loadCap, saveCap, deleteProg } from "./storage.js";
import { generateUUID } from "./utils.js"; // Import the new UUID generator
import { showView } from "./main.js"; // Import the fixed showView function

let currentCap = null;
let currentOptions = ["", "", "", ""]; // For the temporary quiz option state
let correctAnswerIndex = 0;

export function renderAuthor(id = null) {
    const container = document.getElementById("viewAuthor");
    container.innerHTML = "";

    if (id) {
        // Editing an existing capsule
        currentCap = loadCap(id);
        if (!currentCap) {
            container.innerHTML = `<h3 class="text-danger">Error: Capsule not found for editing.</h3>`;
            return;
        }
    } else {
        // Creating a new capsule
        currentCap = {
            id: generateUUID(),
            meta: {
                title: "",
                subject: "",
                level: "Beginner",
                updatedAt: new Date().toISOString()
            },
            notes: [],
            flashcards: [],
            quiz: []
        };
    }
    
    // Build the Authoring UI
    container.innerHTML = `
        <h3 class="mb-4 text-primary">${id ? 'Edit Capsule' : 'New Capsule'}</h3>

        <div class="card p-4 mb-4">
            <h5>1. Capsule Metadata</h5>
            <div class="mb-3">
                <label for="capTitle" class="form-label">Title</label>
                <input type="text" class="form-control" id="capTitle" value="${currentCap.meta.title || ''}" required>
            </div>
            <div class="row">
                <div class="col-md-6 mb-3">
                    <label for="capSubject" class="form-label">Subject</label>
                    <input type="text" class="form-control" id="capSubject" value="${currentCap.meta.subject || ''}" required>
                </div>
                <div class="col-md-6 mb-3">
                    <label for="capLevel" class="form-label">Level</label>
                    <select class="form-select" id="capLevel">
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>
                </div>
            </div>
        </div>
        
        <div class="card p-4 mb-4">
            <h5>2. Notes (${currentCap.notes.length} Total)</h5>
            <div id="notesList" class="mb-3"></div>
            <textarea class="form-control mb-2" id="newNoteText" placeholder="Add a quick note..."></textarea>
            <button class="btn btn-outline-secondary btn-sm" id="btnAddNote">Add Note</button>
        </div>

        <div class="card p-4 mb-4">
            <h5>3. Flashcards (${currentCap.flashcards.length} Total)</h5>
            <div id="flashcardList" class="mb-3"></div>
            <div class="row">
                <div class="col-6">
                    <textarea class="form-control" id="cardFront" placeholder="Front/Question"></textarea>
                </div>
                <div class="col-6">
                    <textarea class="form-control" id="cardBack" placeholder="Back/Answer"></textarea>
                </div>
            </div>
            <button class="btn btn-outline-info btn-sm mt-2" id="btnAddFlashcard">Add Flashcard</button>
        </div>

        <div class="card p-4 mb-4">
            <h5>4. Quiz Questions (${currentCap.quiz.length} Total)</h5>
            <div id="quizList" class="mb-3"></div>
            <div class="mb-3">
                <label for="quizQ" class="form-label">Question</label>
                <input type="text" class="form-control" id="quizQ">
            </div>
            <div id="optionsInput">
                </div>
            <button class="btn btn-outline-warning btn-sm mt-2" id="btnAddQuiz">Add Quiz Question</button>
        </div>
        
        <button class="btn btn-success btn-lg mb-5" id="btnSaveCapsule">Save Capsule to Library</button>
    `;

    // Initialize select element
    document.getElementById("capLevel").value = currentCap.meta.level;

    // --- Dynamic Render Functions ---
    const renderNotes = () => {
        const list = document.getElementById("notesList");
        list.innerHTML = currentCap.notes.map((n, i) => `
            <div class="d-flex justify-content-between alert alert-secondary p-2 mb-2">
                <span>${n.substring(0, 70)}${n.length > 70 ? '...' : ''}</span>
                <button type="button" class="btn-close" data-index="${i}" data-type="note"></button>
            </div>
        `).join("");
        document.querySelector('.card:nth-child(2) h5').textContent = `2. Notes (${currentCap.notes.length} Total)`;
    };

    const renderFlashcards = () => {
        const list = document.getElementById("flashcardList");
        list.innerHTML = currentCap.flashcards.map((c, i) => `
            <div class="d-flex justify-content-between alert alert-info p-2 mb-2">
                <span>Card #${i + 1}: ${c.front.substring(0, 30)} / ${c.back.substring(0, 30)}${c.back.length > 30 ? '...' : ''}</span>
                <button type="button" class="btn-close" data-index="${i}" data-type="flashcard"></button>
            </div>
        `).join("");
        document.querySelector('.card:nth-child(3) h5').textContent = `3. Flashcards (${currentCap.flashcards.length} Total)`;
    };
    
    const renderQuiz = () => {
        const list = document.getElementById("quizList");
        list.innerHTML = currentCap.quiz.map((q, i) => {
            const answerText = q.options[q.answer[0]] || "N/A";
            return `
            <div class="d-flex justify-content-between alert alert-warning p-2 mb-2">
                <span>Q #${i + 1}: ${q.question.substring(0, 50)}${q.question.length > 50 ? '...' : ''} (Answer: ${answerText})</span>
                <button type="button" class="btn-close" data-index="${i}" data-type="quiz"></button>
            </div>
            `;
        }).join("");
        document.querySelector('.card:nth-child(4) h5').textContent = `4. Quiz Questions (${currentCap.quiz.length} Total)`;
    };

    const renderOptionsInput = () => {
        const inputArea = document.getElementById("optionsInput");
        inputArea.innerHTML = '<label class="form-label">Options (Check the correct answer)</label>';
        
        // Ensure 4 options are displayed
        if (currentOptions.length !== 4) currentOptions = ["", "", "", ""]; 
        
        currentOptions.forEach((opt, i) => {
            inputArea.innerHTML += `
                <div class="input-group mb-2">
                    <input type="text" class="form-control quiz-option-input" data-index="${i}" placeholder="Option ${i + 1}" value="${opt}">
                    <div class="input-group-text">
                        <input class="form-check-input mt-0 quiz-answer-check" type="radio" name="quizAnswer" data-index="${i}" ${i === correctAnswerIndex ? 'checked' : ''}>
                    </div>
                </div>
            `;
        });
        
        // Add event listeners for dynamic input changes
        document.querySelectorAll('.quiz-option-input').forEach(input => {
            input.oninput = (e) => currentOptions[parseInt(e.target.dataset.index)] = e.target.value;
        });
        document.querySelectorAll('.quiz-answer-check').forEach(input => {
            input.onchange = (e) => correctAnswerIndex = parseInt(e.target.dataset.index);
        });
    };

    // --- Wire up Event Handlers ---
    
    // 1. Add Note
    document.getElementById("btnAddNote").onclick = () => {
        const note = document.getElementById("newNoteText").value.trim();
        if (note) {
            currentCap.notes.push(note);
            document.getElementById("newNoteText").value = "";
            renderNotes();
        }
    };
    
    // 2. Add Flashcard
    document.getElementById("btnAddFlashcard").onclick = () => {
        const front = document.getElementById("cardFront").value.trim();
        const back = document.getElementById("cardBack").value.trim();
        if (front && back) {
            currentCap.flashcards.push({ front, back });
            document.getElementById("cardFront").value = "";
            document.getElementById("cardBack").value = "";
            renderFlashcards();
        } else {
             alert("Please fill both Front and Back of the flashcard.");
        }
    };
    
    // 3. Add Quiz Question
    document.getElementById("btnAddQuiz").onclick = () => {
        const question = document.getElementById("quizQ").value.trim();
        const validOptions = currentOptions.filter(o => o.trim() !== "");
        
        if (question && validOptions.length >= 2 && currentOptions[correctAnswerIndex].trim()) {
            currentCap.quiz.push({
                question: question,
                options: currentOptions, 
                answer: [correctAnswerIndex] // Single-choice answer stored as an array
            });
            // Reset form
            document.getElementById("quizQ").value = "";
            currentOptions = ["", "", "", ""];
            correctAnswerIndex = 0;
            renderOptionsInput();
            renderQuiz();
        } else {
            alert("Please enter a question, at least two options, and select the correct answer.");
        }
    };
    
    // 4. Deletion (Event Delegation)
    container.onclick = (e) => {
        if (e.target.classList.contains("btn-close")) {
            const index = parseInt(e.target.dataset.index);
            const type = e.target.dataset.type;

            if (type === 'note') {
                currentCap.notes.splice(index, 1);
                renderNotes();
            } else if (type === 'flashcard') {
                currentCap.flashcards.splice(index, 1);
                renderFlashcards();
            } else if (type === 'quiz') {
                currentCap.quiz.splice(index, 1);
                renderQuiz();
            }
        }
    };

    // 5. Save Capsule
    document.getElementById("btnSaveCapsule").onclick = () => {
        const title = document.getElementById("capTitle").value.trim();
        const subject = document.getElementById("capSubject").value.trim();
        const level = document.getElementById("capLevel").value;

        if (!title || !subject) {
            alert("Title and Subject are required fields.");
            return;
        }

        // Update Capsule Metadata
        currentCap.meta = { title, subject, level, updatedAt: new Date().toISOString() };
        
        // Save Capsule Data
        saveCap(currentCap.id, currentCap);

        // Update Index (for the Library list)
        const index = loadIndex();
        const existingIndex = index.findIndex(entry => entry.id === currentCap.id);
        
        const indexEntry = { id: currentCap.id, title: title };

        if (existingIndex > -1) {
            // Update existing entry
            index[existingIndex] = indexEntry;
            // Clear progress if editing to ensure learning stats are reset
            deleteProg(currentCap.id); 
        } else {
            // New entry: add to the beginning
            index.unshift(indexEntry);
        }

        saveIndex(index);

        alert(`Capsule "${title}" saved successfully!`);
        showView("Library");
    };

    // Initial view rendering
    renderNotes();
    renderFlashcards();
    renderQuiz();
    renderOptionsInput();
}