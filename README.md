# File Upload Preview Manager

A front-end-only project where a user picks or drags files, sees them listed with name/size/type, can search, sort, and remove them. Built using only what's typically covered in an HTML/CSS/JS/Bootstrap/jQuery module.

## Tech used (nothing beyond the syllabus)
- **HTML5** – structure, `<input type="file" multiple>`, drag & drop target
- **CSS3** – a handful of custom rules only (`style.css`); everything else is Bootstrap classes
- **Bootstrap 5** – layout, grid, buttons, cards, toast, progress bar
- **JavaScript** – plain arrays, functions, loops, and events; reads a File object's built-in `.name`, `.size`, `.type` properties
- **jQuery** – all DOM manipulation and event handling (`$(...)`, `.on()`, event delegation)

## Why no PHP / MySQL, and no image previews?
This build intentionally stays front-end only, so there's no server to store files or a database to save records in — the file list (`filesData`) is just a plain JavaScript array that lives in memory while the page is open. Refreshing the page clears it, exactly like any other JS variable would.

Real image thumbnails aren't shown either, since reading a file's actual content (to display it as an image) needs the FileReader API, which is a step beyond basic JS. Instead, every file gets a simple emoji icon based on its extension (📄 for docs, 📊 for spreadsheets, 🖼️ for images, etc.) — icons are plain text characters, not an external icon library.

## How each feature works (for Q&A)
| Feature | How |
|---|---|
| Upload | `<input type="file" multiple>` + drag-and-drop listeners (`dragover`/`drop`) |
| Reading file info | Plain JS: `file.name`, `file.size`, `file.type` on each selected File object |
| File type icon | A JS lookup object maps file extension → emoji character |
| List storage | A plain JavaScript array (`filesData`), acting as an in-memory "table" |
| Search | jQuery `.on('input')` filters the array by filename as you type |
| Sort | A `<select>` re-sorts the array by name/size/upload order before re-rendering |
| Delete | `Array.filter()` removes the item by `id`, then the grid re-renders |
| Size limit | Files over 5 MB are rejected with a toast message |
| Progress bar | Purely visual (CSS width set via jQuery) — there's no real transfer happening |

## Known limitation (good to mention proactively)
No image previews and no persistence across refresh — both are deliberate trade-offs to keep the project to plain HTML/CSS/JS/Bootstrap/jQuery, without FileReader or localStorage.

## Files
- `index.html` — page structure (Bootstrap-based, minimal custom markup)
- `style.css` — only the rules Bootstrap doesn't already provide
- `script.js` — all logic, heavily commented
- `README.md` — this file

## How to run
Just open `index.html` in a browser. No build step, no server required.
