
'use client';

type AttemptData = {
    [quizId: string]: {
        date: string; // YYYY-MM-DD
        count: number;
    };
};

type UserAttempts = {
    [userId: string]: AttemptData;
};

const ATTEMPTS_STORAGE_KEY = 'engineering-hub-quiz-attempts';

// Helper to get today's date as YYYY-MM-DD string
const getTodayDateString = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

/**
 * Retrieves all quiz attempts for a specific user.
 * It automatically clears out attempts from previous days.
 * @param {string} userId The user's Quiz ID.
 * @returns {Record<string, number>} A map of quizId to attempt count for today.
 */
export const getQuizAttempts = (userId: string): Record<string, number> => {
    if (typeof window === 'undefined') {
        return {};
    }
    const storedData = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    const allAttempts: UserAttempts = storedData ? JSON.parse(storedData) : {};
    
    const userAttempts = allAttempts[userId] || {};
    const today = getTodayDateString();
    const todayAttempts: Record<string, number> = {};

    for (const quizId in userAttempts) {
        if (userAttempts[quizId].date === today) {
            todayAttempts[quizId] = userAttempts[quizId].count;
        }
    }
    
    // Clean up old data for the current user and save it back
    allAttempts[userId] = Object.entries(userAttempts)
        .filter(([_, data]) => data.date === today)
        .reduce((acc, [quizId, data]) => {
            acc[quizId] = data;
            return acc;
        }, {} as AttemptData);
    
    localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(allAttempts));

    return todayAttempts;
};

/**
 * Records a new quiz attempt for a user for today.
 * @param {string} userId The user's Quiz ID.
 * @param {string} quizId The ID of the quiz that was taken.
 */
export const recordQuizAttempt = (userId: string, quizId: string): void => {
    if (typeof window === 'undefined') {
        return;
    }
    
    const storedData = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    const allAttempts: UserAttempts = storedData ? JSON.parse(storedData) : {};
    
    const userAttempts = allAttempts[userId] || {};
    const today = getTodayDateString();
    
    const currentAttempt = userAttempts[quizId];

    if (currentAttempt && currentAttempt.date === today) {
        userAttempts[quizId].count += 1;
    } else {
        // This is a new attempt for today (or the first ever for this quiz)
        userAttempts[quizId] = {
            date: today,
            count: 1,
        };
    }
    
    allAttempts[userId] = userAttempts;
    localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(allAttempts));
};
