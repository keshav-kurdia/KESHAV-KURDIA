/* =====================================================================
   FILE UPLOAD PREVIEW MANAGER (simplified, front-end only)
   ---------------------------------------------------------------------
   This version uses only plain JavaScript (variables, arrays, functions,
   events) and jQuery for DOM manipulation, plus Bootstrap for styling.

   There is no PHP/MySQL backend, so nothing is actually "uploaded" to
   a server. There is also no localStorage, so the file list only lives
   in memory while the page is open -- refreshing the page clears it,
   same as any plain JS array would.

   Each file the user picks is a normal JavaScript File object, and we
   just read its built-in properties: file.name, file.size, file.type.
   ===================================================================== */

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file limit

let filesData = [];   // in-memory array = our "table rows"
let orderCounter = 0; // simple counter to remember upload order

/* ---------------------------------------------------------------
   HELPERS
--------------------------------------------------------------- */
function formatBytes(bytes) {
  if (bytes === 0) return "0 KB";
  const units = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(1) + " " + units[i];
}

function getExtension(name) {
  return name.split(".").pop().toLowerCase();
}

// Returns a simple emoji "icon" based on the file extension.
// (No icon library is used, just plain text/emoji characters.)
function getIcon(ext, type) {
  const map = {
    pdf: "📕", doc: "📄", docx: "📄", txt: "📄",
    xls: "📊", xlsx: "📊", csv: "📊",
    ppt: "📽️", pptx: "📽️",
    zip: "🗜️", rar: "🗜️",
    mp3: "🎵", wav: "🎵",
    mp4: "🎬", mov: "🎬"
  };
  if (map[ext]) return map[ext];
  if (type && type.startsWith("image/")) return "🖼️";
  return "📁";
}

function showToast(message, bgClass) {
  const $toast = $("#appToast");
  $("#appToastBody").text(message);
  $toast.removeClass().addClass("toast align-items-center text-white border-0 " + bgClass);
  bootstrap.Toast.getOrCreateInstance($toast[0]).show();
}

/* ---------------------------------------------------------------
   RENDER -- rebuild the grid from a given list of file objects
--------------------------------------------------------------- */
function renderFiles(list) {
  const $grid = $("#fileGrid");
  $grid.empty();

  $("#emptyState").toggleClass("d-none", list.length > 0);

  list.forEach(file => {
    const card =
      '<div class="col-sm-6 col-md-4 col-lg-3">' +
        '<div class="file-card h-100 text-center">' +
          '<div class="file-icon mb-2">' + getIcon(getExtension(file.name), file.type) + '</div>' +
          '<div class="file-name fw-semibold small" title="' + file.name + '">' + file.name + '</div>' +
          '<div class="text-muted mb-2" style="font-size:0.75rem;">' +
            formatBytes(file.size) + ' &bull; ' + (file.type || 'unknown type') +
          '</div>' +
          '<button class="btn btn-sm btn-outline-danger w-100 deleteBtn" data-id="' + file.id + '">Remove</button>' +
        '</div>' +
      '</div>';
    $grid.append(card);
  });

  updateStats();
}

/* ---------------------------------------------------------------
   STATS STRIP
--------------------------------------------------------------- */
function updateStats() {
  const totalSize = filesData.reduce((sum, f) => sum + f.size, 0);
  $("#statCount").text(filesData.length);
  $("#statSize").text(formatBytes(totalSize));
}

/* ---------------------------------------------------------------
   GETTING THE CURRENTLY VISIBLE LIST (search + sort applied)
--------------------------------------------------------------- */
function getVisibleList() {
  const term = $("#searchInput").val().toLowerCase().trim();
  let list = filesData.filter(f => f.name.toLowerCase().includes(term));

  const sortBy = $("#sortSelect").val();
  switch (sortBy) {
    case "orderAsc":  list.sort((a, b) => a.order - b.order); break;
    case "orderDesc": list.sort((a, b) => b.order - a.order); break;
    case "nameAsc":   list.sort((a, b) => a.name.localeCompare(b.name)); break;
    case "nameDesc":  list.sort((a, b) => b.name.localeCompare(a.name)); break;
    case "sizeAsc":   list.sort((a, b) => a.size - b.size); break;
    case "sizeDesc":  list.sort((a, b) => b.size - a.size); break;
  }
  return list;
}

function refresh() {
  renderFiles(getVisibleList());
}

/* ---------------------------------------------------------------
   ADDING FILES
--------------------------------------------------------------- */
function handleFiles(fileList) {
  const files = Array.from(fileList);
  if (files.length === 0) return;

  $("#progressWrap").removeClass("d-none");
  $("#progressBar").css("width", "0%");

  let added = 0;

  files.forEach((file, i) => {
    if (file.size > MAX_FILE_SIZE) {
      showToast('"' + file.name + '" is too large (max 5 MB).', "bg-danger");
    } else {
      filesData.push({
        id: "f" + Date.now() + i,     // simple unique id
        name: file.name,
        size: file.size,
        type: file.type || "unknown",
        order: orderCounter++
      });
      added++;
    }

    // update the fake progress bar as we go through the list
    const pct = Math.round(((i + 1) / files.length) * 100);
    $("#progressBar").css("width", pct + "%");
  });

  setTimeout(() => $("#progressWrap").addClass("d-none"), 400);

  if (added > 0) {
    showToast(added + " file(s) added.", "bg-success");
  }

  refresh();
}

/* ---------------------------------------------------------------
   EVENT BINDINGS
--------------------------------------------------------------- */
$(function () {
  refresh(); // show empty state on first load

  // Browse button opens the hidden file input
  $("#browseBtn").on("click", () => $("#fileInput").trigger("click"));

  $("#fileInput").on("change", function () {
    handleFiles(this.files);
    $(this).val(""); // reset so the same file can be re-selected later
  });

  // Drag & drop
  const $dropZone = $("#dropZone");
  $dropZone.on("dragover", function (e) {
    e.preventDefault();
    $dropZone.addClass("dragover");
  });
  $dropZone.on("dragleave", () => $dropZone.removeClass("dragover"));
  $dropZone.on("drop", function (e) {
    e.preventDefault();
    $dropZone.removeClass("dragover");
    handleFiles(e.originalEvent.dataTransfer.files);
  });

  // Delete one file (event delegation since cards are added dynamically)
  $("#fileGrid").on("click", ".deleteBtn", function () {
    const id = $(this).data("id");
    filesData = filesData.filter(f => f.id !== id);
    refresh();
    showToast("File removed.", "bg-secondary");
  });

  // Search (live filter as you type)
  $("#searchInput").on("input", refresh);

  // Sort
  $("#sortSelect").on("change", refresh);

  // Clear all
  $("#clearAllBtn").on("click", () => {
    if (filesData.length === 0) return;
    if (confirm("Remove all added files?")) {
      filesData = [];
      refresh();
      showToast("All files cleared.", "bg-secondary");
    }
  });
});
