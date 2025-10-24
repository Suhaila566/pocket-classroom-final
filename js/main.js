// js/main.js - Copy and replace your existing main.js

import { renderLibrary } from "./library.js";
import { renderAuthor } from "./author.js";
import { renderLearn } from "./learn.js";

const views = {
    Library: document.getElementById("viewLibrary"),
    Author: document.getElementById("viewAuthor"),
    Learn: document.getElementById("viewLearn")
};

// 💡 FIX: showView must be exported to be callable from other modules.
// It now accepts an optional 'id' for editing/learning a specific capsule.
export function showView(name, id = null) {
    Object.values(views).forEach(v => (v.style.display = "none"));

    const activeView = views[name];
    if (activeView) {
        activeView.style.display = "block";

        // Pass the ID to the relevant render functions
        if (name === "Library") renderLibrary();
        if (name === "Author") renderAuthor(id); 
        if (name === "Learn") renderLearn(id); 
    } else {
        console.error("No view found for:", name);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // These handlers now call the exported showView function
    document.getElementById("navLibrary").onclick = () => showView("Library");
    document.getElementById("navAuthor").onclick = () => showView("Author");
    document.getElementById("navLearn").onclick = () => showView("Learn");

    // Initial load
    showView("Library");
});