// js/library.js - Copy and replace your existing library.js

import { loadIndex, loadCap, loadProg, saveIndex, saveCap, deleteCap, deleteProg } from "./storage.js";
import { showView } from "./main.js"; // 💡 FIX: Import the exported function

export function renderLibrary() {
    const container = document.getElementById("viewLibrary");
    container.innerHTML = "";

    // Add Import UI (Requirement A.4)
    const importArea = document.createElement("div");
    importArea.innerHTML = `
        <h2 class="mb-4 text-primary">Your Pocket Library</h2>
        <div class="input-group mb-4">
            <input type="text" class="form-control" id="importJson" placeholder="Paste Capsule JSON here to import...">
            <button class="btn btn-outline-info" id="btnImport">Import</button>
        </div>
        <div id="importFeedback" class="text-danger mb-3"></div>
        <h4 class="mb-3 text-secondary">Saved Capsules</h4>
    `;
    container.appendChild(importArea);
    
    document.getElementById("btnImport").onclick = handleImport;

    const index = loadIndex();
    if (index.length === 0) {
        container.innerHTML += `<p class="text-muted">No capsules yet. Create one in Author mode.</p>`;
        return;
    }

    index.forEach(entry => {
        const cap = loadCap(entry.id);
        if (!cap) return;

        const prog = loadProg(entry.id) || {};
        const knownCount = prog.knownFlashcards?.length || 0;
        const bestScore = prog.bestScore || 0;
        
        // 💡 FIX: Calculate known cards percentage correctly
        const totalCards = cap.flashcards?.length || 0;
        const knownPercentage = totalCards > 0 ? Math.round((knownCount / totalCards) * 100) : 0;

        const card = document.createElement("div");
        card.className = "card mb-3 p-3";

        card.innerHTML = `
            <h5>${cap.meta.title}</h5>
            <span class="badge bg-info me-2">${cap.meta.level}</span>
            <span class="badge bg-secondary">${cap.meta.subject}</span>
            <p class="text-muted">Updated: ${timeAgo(cap.meta.updatedAt)}</p>
            <div class="progress mb-2">
                <div class="progress-bar bg-success" style="width:${bestScore}%">${bestScore}% Quiz</div>
            </div>
            <div class="progress mb-2">
                <div class="progress-bar bg-primary" style="width:${knownPercentage}%">${knownPercentage}% Cards Known</div>
            </div>
            <div>
                <button class="btn btn-sm btn-outline-primary me-2 btnLearn">Learn</button>
                <button class="btn btn-sm btn-outline-warning me-2 btnEdit">Edit</button>
                <button class="btn btn-sm btn-outline-success me-2 btnExport">Export</button>
                <button class="btn btn-sm btn-outline-danger btnDelete">Delete</button>
            </div>
        `;

        // Use the fixed showView with ID argument
        card.querySelector(".btnLearn").onclick = () => showView("Learn", entry.id); 
        card.querySelector(".btnEdit").onclick = () => showView("Author", entry.id); 
        
        card.querySelector(".btnExport").onclick = () => {
            const data = JSON.stringify(cap, null, 2);
            navigator.clipboard.writeText(data);
            alert("Capsule copied to clipboard. Share the JSON!");
        };

        card.querySelector(".btnDelete").onclick = () => {
            if (confirm(`Are you sure you want to delete "${cap.meta.title}"?`)) {
                deleteCap(entry.id);
                deleteProg(entry.id);
                const updated = index.filter(i => i.id !== entry.id);
                saveIndex(updated);
                renderLibrary();
            }
        };

        container.appendChild(card);
    });
}

function handleImport() {
    const input = document.getElementById("importJson");
    const feedback = document.getElementById("importFeedback");
    feedback.textContent = "";

    try {
        const cap = JSON.parse(input.value);
        // Basic validation
        if (!cap.id || !cap.meta || !cap.meta.title || !Array.isArray(cap.flashcards)) {
            feedback.textContent = "Error: Invalid Capsule JSON structure.";
            return;
        }

        const index = loadIndex();
        const existing = index.find(i => i.id === cap.id);

        if (existing) {
            if (!confirm(`Capsule "${cap.meta.title}" already exists. Overwrite?`)) return;
            index.splice(index.findIndex(i => i.id === cap.id), 1); // Remove old index entry
            deleteProg(cap.id); // Reset progress on overwrite
        }
        
        // Add new/updated capsule to the index and save
        index.unshift({ id: cap.id, title: cap.meta.title });
        saveIndex(index);
        
        cap.meta.updatedAt = new Date().toISOString();
        saveCap(cap.id, cap);

        input.value = ""; 
        alert(`Capsule "${cap.meta.title}" successfully imported!`);
        renderLibrary(); 
    } catch (e) {
        feedback.textContent = "Error: Invalid JSON format. Please check the syntax.";
    }
}


function timeAgo(iso) {
    const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}