// New exercise added later.
// This is the only file created for it.

export default {
    id: 'counting',
    title: 'Count the Stars',

    questions: [
        {
            prompt: 'How many? ⭐⭐',
            speak: 'How many stars',
            options: ['2', '3'],
            answer: '2',
            errorType: 'counting'
        },
        {
            prompt: 'How many? ⭐⭐⭐⭐',
            speak: 'How many stars',
            options: ['4', '5'],
            answer: '4',
            errorType: 'counting'
        }
    ]
};