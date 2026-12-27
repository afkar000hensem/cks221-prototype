export default {
    id: 'quiz',
    title: 'Fun Quiz',

    questions: [
        {
            prompt: 'Which letter comes after A?',
            speak: 'Which letter comes after A',
            options: ['B', 'C'],
            answer: 'B',
            errorType: 'abc'
        },
        {
            prompt: 'Which letter comes after C?',
            speak: 'Which letter comes after C',
            options: ['E', 'D'],
            answer: 'D',
            errorType: 'abc'
        },
        {
            prompt: 'Which one is RED?',
            speak: 'Which one is red',
            options: ['🟥', '🟦'],
            answer: '🟥',
            errorType: 'colour'
        },
        {
            prompt: 'Which one is YELLOW?',
            speak: 'Which one is yellow',
            options: ['🟨', '🟩'],
            answer: '🟨',
            errorType: 'colour'
        },
        {
            prompt: 'Which one is a CIRCLE?',
            speak: 'Which one is a circle',
            options: ['🔺', '⚪'],
            answer: '⚪',
            errorType: 'shape'
        },
        {
            prompt: 'Which one is a TRIANGLE?',
            speak: 'Which one is a triangle',
            options: ['🔺', '⬛'],
            answer: '🔺',
            errorType: 'shape'
        },
        {
            prompt: 'Which word rhymes with CAT?',
            speak: 'Which word rhymes with cat',
            options: ['hat', 'dog'],
            answer: 'hat',
            errorType: 'rhyme'
        },
        {
            prompt: 'Which word rhymes with SUN?',
            speak: 'Which word rhymes with sun',
            options: ['fun', 'cup'],
            answer: 'fun',
            errorType: 'rhyme'
        }
    ]
};