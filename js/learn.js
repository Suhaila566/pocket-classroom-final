// js/learn.js - Complete code for the Learn View

import { loadCap, loadProg, saveProg } from "./storage.js";
import { showView } from "./main.js"; // Import showView for navigation (though not used in this file, it's good practice)

let currentCapId = null;

export function renderLearn(id) {
    if (!id) {
        document.getElementById("viewLearn").innerHTML = `<p class="text-danger">Please select a capsule from the Library first.</p>`;
        return;
    }
    currentCapId = id;

    const cap = loadCap(currentCapId);
    if (!cap) return;

    const container = document.getElementById("viewLearn");
    container.innerHTML = `
        <h3 class="mb-4 text-info">Learn: ${cap.meta.title}</h3>
        <div class="mb-3">
            <button class="btn btn-outline-info me-2" id="btnNotes">Notes</button>
            <button class="btn btn-outline-primary me-2" id="btnFlashcards">Flashcards</button>
            <button class="btn btn-outline-success" id="btnQuiz">Quiz</button>
        </div>
        <div id="learnContent"></div>
    `;

    // Pass the capsule object directly to the handlers
    document.getElementById("btnNotes").onclick = () => showNotes(cap);
    document.getElementById("btnFlashcards").onclick = () => showFlashcards(cap);
    document.getElementById("btnQuiz").onclick = () => showQuiz(cap);

    // Set a default view when learning starts
    showNotes(cap); 
}

function showNotes(cap) {
    const content = document.getElementById("learnContent");
    if (!cap.notes || cap.notes.length === 0) {
        content.innerHTML = `<p class="text-muted">No notes available for this capsule.</p>`;
        return;
    }

    content.innerHTML = cap.notes.map(n => `<div class="card p-3 mb-2">${n}</div>`).join("");
}

function showFlashcards(cap) {
    const content = document.getElementById("learnContent");
    if (!cap.flashcards || cap.flashcards.length === 0) {
        content.innerHTML = `<p class="text-muted">No flashcards available for this capsule. Go to Author mode to create some.</p>`;
        return;
    }

    // Initialize/load progress
    const prog = loadProg(cap.id) || { knownFlashcards: [] };
    if (!prog.knownFlashcards) prog.knownFlashcards = []; 
    
    // Filter to only unknown cards for the current session
    let unknownCards = cap.flashcards.map((card, index) => ({ ...card, index })).filter(
        (card) => !prog.knownFlashcards.includes(card.index)
    );
    let index = 0;

    const showCard = () => {
        if (unknownCards.length === 0) {
            content.innerHTML = `<p class="alert alert-success">Congrats! You know all ${cap.flashcards.length} cards in this capsule.</p>`;
            saveProg(cap.id, prog);
            return;
        }

        if (index >= unknownCards.length) {
            content.innerHTML = `<p class="alert alert-success">Done reviewing! You have ${prog.knownFlashcards.length} cards known. Keep going!</p>`;
            saveProg(cap.id, prog);
            return;
        }

        const cardData = unknownCards[index];
        
        content.innerHTML = `
            <div class="card p-4">
                <h5>Flashcard (${index + 1} / ${unknownCards.length} Unknown)</h5>
                <p class="h4 my-4">${cardData.front}</p>
                <button class="btn btn-outline-secondary" id="btnShowBack">Show Answer</button>
                <div id="backArea" class="mt-3" style="display:none;">
                    <h5 class="text-info">Answer:</h5>
                    <p class="h5">${cardData.back}</p>
                    <div class="d-flex justify-content-center">
                        <button class="btn btn-success me-3" id="btnKnown">I knew it</button>
                        <button class="btn btn-danger" id="btnUnknown">Review later</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("btnShowBack").onclick = () => {
            document.getElementById("btnShowBack").style.display = 'none';
            document.getElementById("backArea").style.display = "block";
        };

        document.getElementById("btnKnown").onclick = () => {
            // Mark the card's original index as known in the progress object
            if (!prog.knownFlashcards.includes(cardData.index)) {
                prog.knownFlashcards.push(cardData.index);
            }
            index++;
            showCard();
        };

        document.getElementById("btnUnknown").onclick = () => {
            // Simply move to next card
            index++;
            showCard();
        };
    };

    showCard();
}

function showQuiz(cap) {
    const content = document.getElementById("learnContent");
    if (!cap.quiz || cap.quiz.length === 0) {
        content.innerHTML = `<p class="text-muted">No quiz questions available for this capsule. Go to Author mode to create some.</p>`;
        return;
    }

    const prog = loadProg(cap.id) || { bestScore: 0 };
    let score = 0;
    let index = 0;

    const showQuestion = () => {
        if (index >= cap.quiz.length) {
            const percent = Math.round((score / cap.quiz.length) * 100);
            content.innerHTML = `
                <div class="alert alert-info">
                    <h5>Quiz complete!</h5>
                    <p class="h4">Final Score: ${percent}% (${score} / ${cap.quiz.length})</p>
                    <p class="text-muted">Previous Best: ${prog.bestScore}%</p>
                </div>
            `;
            if (percent > (prog.bestScore || 0)) {
                prog.bestScore = percent;
                saveProg(cap.id, prog); // Save new best score
            }
            return;
        }

        const q = cap.quiz[index];
        content.innerHTML = `
            <div class="card p-4">
                <h5>Question ${index + 1} of ${cap.quiz.length}:</h5>
                <p class="h4 my-3">${q.question}</p>
                ${q.options.map((opt, i) => opt.trim() ? `
                    <button class="btn btn-outline-secondary d-block mb-2 text-start w-100" data-index="${i}">${opt}</button>
                ` : '').join("")}
            </div>
        `;

        content.querySelectorAll("button[data-index]").forEach(btn => {
            btn.onclick = () => {
                const selected = parseInt(btn.dataset.index);
                
                // Check if the selected index is in the answer array
                const isCorrect = q.answer.includes(selected);
                
                // Provide visual feedback
                btn.classList.remove('btn-outline-secondary');
                btn.classList.add(isCorrect ? 'btn-success' : 'btn-danger');
                
                if (isCorrect) score++;
                
                // Disable all buttons to prevent double clicking
                content.querySelectorAll("button[data-index]").forEach(b => b.disabled = true);
                
                // Highlight the correct answer if the user was wrong (for single choice)
                if (!isCorrect) {
                     const correctIndex = q.answer[0];
                     content.querySelector(`[data-index="${correctIndex}"]`).classList.add('btn-outline-success');
                }

                // Move to the next question after a short delay
                setTimeout(() => {
                    index++;
                    showQuestion();
                }, 750);
            };
        });
    };

    showQuestion();
}