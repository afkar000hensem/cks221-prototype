// Activity interface: id, title, start(), complete(question, chosen)

export function makeActivity({ id, title, questions }) {

    // Check whether the activity has valid information
    if (!id || !title || !Array.isArray(questions) || questions.length === 0) {
        throw new Error(
            'Invalid activity ' + id + ': needs id, title and at least one question'
        );
    }

    // Check whether every question has a valid answer
    questions.forEach((q, i) => {
        if (!q.options?.includes(q.answer)) {
            throw new Error(
                'Activity ' + id + ' question ' + (i + 1) +
                ': answer must be one of the options'
            );
        }
    });

    // Return the activity with its two functions
    return {
        id,
        title,

        // Start the activity and return its questions
        start: () => ({
            activity: id,
            questions
        }),

        // Check the child's answer
        complete: (question, chosen) => {

            const correct = chosen === question.answer;

            return {
                activity: id,
                score: correct ? 1 : 0,
                stars: correct ? 1 : 0,
                errorType: correct ? null : question.errorType,
                time: new Date().toISOString()
            };
        }
    };
}