let app = JSON.parse(localStorage.getItem("fileManager")) || {
    folders: [{ name: "General", files: [] }],
    current: 0
};

const dropZone = document.getElementById("dropZone");

function save() {
    localStorage.setItem("fileManager", JSON.stringify(app));
}

/* Folder logic */
function addFolder() {
    const name = document.getElementById("newFolder").value.trim();
    if (!name) return;

    app.folders.push({ name, files: [] });
    document.getElementById("newFolder").value = "";
    save();
    renderFolders();
}

function deleteFolder(index) {
    if (app.folders.length === 1) {
        alert("At least one folder is required.");
        return;
    }

    if (!confirm(`Delete "${app.folders[index].name}" and all files?`)) return;

    app.folders.splice(index, 1);
    if (app.current >= app.folders.length) {
        app.current = app.folders.length - 1;
    }
    save();
    renderFolders();
}

function openFolder(index) {
    app.current = index;
    save();
    renderFolders();
}

function renderFolders() {
    folderList.innerHTML = "";

    app.folders.forEach((folder, index) => {
        const li = document.createElement("li");
        li.className = `folder-item ${index === app.current ? "active" : ""}`;

        // Folder click
        li.addEventListener("click", () => {
            app.current = index;
            save();
            renderFolders();
        });

        // Folder name
        const nameSpan = document.createElement("span");
        nameSpan.textContent = folder.name;

        // Delete icon
        const deleteSpan = document.createElement("span");
        deleteSpan.textContent = "🗑️";
        deleteSpan.className = "folder-delete";

        deleteSpan.addEventListener("click", (e) => {
            e.stopPropagation(); // 🔥 VERY IMPORTANT
            deleteFolder(index);
        });

        li.appendChild(nameSpan);
        li.appendChild(deleteSpan);
        folderList.appendChild(li);
    });

    renderFiles();
}


/* File logic */
function handleFiles(files) {
    [...files].forEach(file => {
        app.folders[app.current].files.push({
            name: file.name,
            size: file.size,
            type: file.type
        });
    });
    save();
    renderFiles();
}

function deleteFile(index) {
    app.folders[app.current].files.splice(index, 1);
    save();
    renderFiles();
}

/* Drag & Drop */
dropZone.addEventListener("dragover", e => {
    e.preventDefault();
    dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", e => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    handleFiles(e.dataTransfer.files);
});

/* Render files */
function renderFiles() {
    const grid = document.getElementById("fileGrid");
    grid.innerHTML = "";

    app.folders[app.current].files.forEach((f, i) => {
        grid.innerHTML += `
            <div class="file">
                <div class="delete" onclick="deleteFile(${i})">✖</div>
                <span>${fileIcon(f.type)}</span>
                <h4>${f.name}</h4>
                <p>${formatSize(f.size)}</p>
            </div>`;
    });
}

/* Search */
function searchFiles() {
    const q = document.getElementById("search").value.toLowerCase();
    document.querySelectorAll(".file").forEach(card => {
        card.style.display = card.innerText.toLowerCase().includes(q)
            ? "block" : "none";
    });
}

/* Helpers */
function fileIcon(type) {
    if (type.includes("image")) return "🖼️";
    if (type.includes("pdf")) return "📕";
    if (type.includes("video")) return "🎬";
    if (type.includes("zip")) return "🗜️";
    return "📄";
}

function formatSize(bytes) {
    return bytes < 1024 ? bytes + " B"
        : bytes < 1048576 ? (bytes / 1024).toFixed(1) + " KB"
        : (bytes / 1048576).toFixed(1) + " MB";
}

renderFolders();
