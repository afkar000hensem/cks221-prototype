export default {
    id: 'phonics',
    title: 'Match the Sound',

    questions: [
        {
            prompt: 'Which letter says buh?',
            speak: 'buh',
            options: ['b', 'd'],
            answer: 'b',
            errorType: 'b/d mix-up'
        },
        {
            prompt: 'Which letter says duh?',
            speak: 'duh',
            options: ['b', 'd'],
            answer: 'd',
            errorType: 'b/d mix-up'
        },
        {
            prompt: 'Which letter says puh?',
            speak: 'puh',
            options: ['p', 'q'],
            answer: 'p',
            errorType: 'p/q mix-up'
        },
        {
            prompt: 'Which letter says mmm?',
            speak: 'mmm',
            options: ['m', 'w'],
            answer: 'm',
            errorType: 'm/w mix-up'
        }
    ]
};