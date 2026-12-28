// New audiobook activity.
// Uses the same activity structure as counting.js.

export default {
    id: 'audiobook',
    title: 'Audiobooks',

    questions: [
        {
            passage: 'The cat sat on the mat. The cat saw a red ball.',
            prompt: 'What did the cat see?',
            speak: 'What did the cat see?',
            options: ['A red ball', 'A dog'],
            answer: 'A red ball',
            errorType: 'listening'
        },
        {
            passage: 'Sam went to the park. Sam played on the swing.',
            prompt: 'Where did Sam play?',
            speak: 'Where did Sam play?',
            options: ['The swing', 'The pool'],
            answer: 'The swing',
            errorType: 'listening'
        }
    ]
};