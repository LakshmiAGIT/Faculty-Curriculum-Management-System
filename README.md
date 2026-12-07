# VJCET-CSE LECTURES

Run locally: `python -m http.server 8000` then open http://localhost:8000 (file:// will not work).
Deploy: upload this folder to any static host.

## Assets
Put `faculty-photo.jpg` and `college-logo.png` in `assets/`. Placeholders show until then.

## Add a subject (no code changes)
1. Copy `data/subjects/machine-learning-s5-2026.json`, rename it uniquely (the file name is the subject's ID), edit it.
2. List the file under the right year, branch and semester in `data/academic-index.json`. Add new years, branches or semesters there too.
3. Add materials to a module:
   `{ "type": "notes", "title": "Module 1 Notes", "url": "files/ml-m1.pdf", "description": "optional" }`
   Types: notes, presentations, assignments, question-papers, programs, references.
4. Set `currentYear` in `academic-index.json` when a new year starts.

Faculty details, welcome text, expertise and other lists live in `data/faculty-config.json`. Empty lists are hidden.
