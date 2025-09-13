

'use server';

import type { User, LeaderboardEntry, Quiz } from '@/lib/types';
import fs from 'fs/promises';
import path from 'path';

// --- Helper Functions ---
const formatTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
};

// Paths to the JSON files
const leaderboardDbPath = path.join(process.cwd(), 'src', 'lib', 'leaderboard-db.json');
const quizzesDbPath = path.join(process.cwd(), 'src', 'lib', 'quizzes-db.json');

// --- Quiz Data Helpers ---
export async function getQuizzesAction(): Promise<Quiz[]> {
    try {
        const fileContent = await fs.readFile(quizzesDbPath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        console.error("Failed to read quizzes DB from action:", error);
        return [];
    }
}


// --- Leaderboard Data Helpers ---
async function readLeaderboard(): Promise<Omit<LeaderboardEntry, 'rank'>[]> {
    try {
        await fs.access(leaderboardDbPath);
        const fileContent = await fs.readFile(leaderboardDbPath, 'utf-8');
        // If file is empty, return empty array
        if (fileContent.trim() === '') {
            return [];
        }
        return JSON.parse(fileContent);
    } catch (error) {
        // If the file doesn't exist, it means no scores have been saved yet.
        // We'll create it when the first score is written.
        return [];
    }
}

async function writeLeaderboard(data: Omit<LeaderboardEntry, 'rank'>[]): Promise<void> {
    try {
        await fs.writeFile(leaderboardDbPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error('Failed to write to leaderboard DB file:', error);
    }
}


// --- Server Actions ---

export async function calculateAndSaveResultsAction(
  quizId: string,
  answers: { [key:string]: string },
  totalTime: number,
  user: User
) {
  const quizzes = await getQuizzesAction();
  const quiz = quizzes.find((q) => q.id === quizId);

  if (!quiz) {
    return { success: false, error: 'Quiz not found.' };
  }

  let score = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;

  quiz.questions.forEach((q) => {
    const userAnswer = answers[q.id];
    if (userAnswer) {
      if (userAnswer === q.correctAnswer) {
        score += 2;
        correctAnswers++;
      } else {
        score -= 0.4; // 20% of 2 marks
        incorrectAnswers++;
      }
    }
  });

  const totalQuestions = quiz.questions.length;
  const skipped = totalQuestions - (correctAnswers + incorrectAnswers);
  const totalPossibleScore = totalQuestions * 2;
  const percentage = Math.max(0, (score / totalPossibleScore) * 100);

  const finalResults = {
    score: parseFloat(score.toFixed(2)),
    totalPossibleScore,
    correctAnswers,
    incorrectAnswers,
    skipped,
    totalQuestions,
    percentage,
    timeTaken: totalTime,
  };
  
  // Only save to leaderboard if it's a 'main' quiz
  if (quiz.quizType === 'simple') {
      return { success: true, results: { ...finalResults, leaderboardUpdated: false } };
  }

  let leaderboardUpdated = false;

  try {
    const leaderboard = await readLeaderboard();
    const userDisciplineIndex = leaderboard.findIndex(
      (entry) => entry.userId === user.quizId && entry.discipline === quiz.discipline
    );
    
    const newEntry: Omit<LeaderboardEntry, 'rank'> = {
      userId: user.quizId,
      name: user.fullName,
      score: finalResults.score,
      correct: correctAnswers,
      incorrect: incorrectAnswers,
      time: formatTime(totalTime),
      discipline: quiz.discipline,
    };
    
    if (userDisciplineIndex > -1) {
      // User has a previous score for this discipline, check if the new one is higher
      if (leaderboard[userDisciplineIndex].score < finalResults.score) {
        leaderboard[userDisciplineIndex] = newEntry; // Update the score
        leaderboardUpdated = true;
      }
    } else {
      // First time user is playing for this discipline
      leaderboard.push(newEntry);
      leaderboardUpdated = true;
    }

    if (leaderboardUpdated) {
        await writeLeaderboard(leaderboard);
    }

  } catch (error) {
    console.error('Error saving score to local leaderboard file: ', error);
    // Even if saving to leaderboard fails, we can still return the quiz results.
    return {
      success: true,
      results: { ...finalResults, leaderboardUpdated },
      error: 'Could not save your score to the leaderboard.',
    };
  }

  return { success: true, results: { ...finalResults, leaderboardUpdated } };
}


export async function getLeaderboardAction(
  discipline: string
): Promise<LeaderboardEntry[]> {
  try {
    const entries = await readLeaderboard();

    const filteredEntries =
      discipline && discipline !== 'All'
        ? entries.filter((entry) => entry.discipline === discipline)
        : entries;

    const sortedEntries = filteredEntries.sort((a, b) => b.score - a.score);

    const rankedEntries: LeaderboardEntry[] = sortedEntries.map((entry, index) => ({
        ...entry,
        rank: index + 1,
    }));
    
    return rankedEntries;

  } catch (error) {
    console.error('Error fetching leaderboard from local file: ', error);
    return [];
  }
}
