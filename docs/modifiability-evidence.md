# Modifiability Evidence

## Adding a New Activity: Count the Stars

The Counting activity was added to the existing DyslexiLearn system using only one new file, `counting.js`.

The existing ActivityRegistry uses Vite's `import.meta.glob()` to automatically detect JavaScript files inside the modules folder. Therefore, when a new activity is added, the registry can detect it without requiring changes to the existing activity code.

The new Counting activity follows the same structure as the existing Phonics and Quiz activities. It provides an activity ID, title and questions, which are processed by the existing `makeActivity()` function.

### Git Evidence

The command `git show --stat HEAD` produced the following result:

- File changed: `frontend/src/activities/modules/counting.js`
- Files changed: 1
- Insertions: 24
- Deletions: 0

This demonstrates the Modifiability quality attribute because a new learning activity can be introduced without modifying the existing Activity.js, ActivityRegistry.js, Phonics or Quiz files.