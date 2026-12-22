# AI Vibe Coding - Full Stack JavaScript Techdegree Project 11

## Created By

- Name: Stephen Young
- Date Completed: December 21, 2026

---

## Tools Used

_List all the AI tools you utilized to complete the project._

- Claude (Anthropic) in Cowork mode, used to scaffold, write, and test the app

---

## What Worked

_Describe what parts of the project went smoothly or turned out well. This could include specific features, code organization, approaches to prompts or workflow habits._

- Giving the assistant the exact requirements and the example markup produced working models, routes, and Pug views on the first pass.
- Small shared helpers (`lib/helpers.js`) and Pug mixins kept the books, patrons, and loans code consistent and avoided copy-paste.
- Testing every route with real requests (empty fields, bad numbers, duplicates, missing ids) caught bugs before I submitted.

---

## What Didn't Work

_Explain what parts of the project were challenging or didn't go as planned. Did you hit bugs, confusion, or dead ends?_

- `sqlite3` could not download its prebuilt binary in the assistant's sandbox, so the assistant built it from source there. A normal `npm install` works on a regular machine.
- A bug where the page heading changed to the invalid value after a failed update. The model instance was mutated before validation failed. It only showed up in testing, not by reading the code.
- The provided database tables are lowercase with no timestamp columns, so the models needed `tableName` and `timestamps: false`.

---

## Pros / Cons of Using an AI Coding Assistant

### Pros

_What were the benefits of using an AI assistant during this project?_

- Fast scaffolding and consistent code across three resources.
- Good at spotting edge cases (non-numeric IDs, already-returned loans, books already checked out).
- Explains its choices, which helps when reviewing the code.

### Cons

_What were the downsides, limitations, or challenges when relying on AI during this project?_

- Code still needs a human to read and test it; the assistant's first draft had a subtle bug.
- It can assume things about the database that don't match the provided file.
- Easy to accept code you don't fully understand, so review each piece against the project requirements.

---

## Running the App

```
npm install
npm start
```

Then open http://localhost:3000.
