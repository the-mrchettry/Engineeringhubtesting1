
'use client';

import { useState, useEffect, useMemo } from "react";
import type { Quiz, MCQ } from "@/lib/types";
import { QuizClient } from "./QuizClient";
import { QuizLobby } from "./QuizLobby";

// Fisher-Yates shuffle algorithm
const shuffleArray = (array: MCQ[]): MCQ[] => {
  let currentIndex = array.length, randomIndex;

  // While there remain elements to shuffle.
  while (currentIndex !== 0) {
    // Pick a remaining element.
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }

  return array;
}


export function QuizPageClient({ quiz }: { quiz: Quiz }) {
  const [quizStarted, setQuizStarted] = useState(false);
  const [questionsForQuiz, setQuestionsForQuiz] = useState<MCQ[]>([]);

  useEffect(() => {
    // This logic runs only once when the quiz is started.
    if (quizStarted) {
        const allQuestions = [...quiz.questions];
        const shuffled = shuffleArray(allQuestions);
        
        if (quiz.quizType === 'simple') {
            // For simple quizzes, take only the first 10 random questions.
            setQuestionsForQuiz(shuffled.slice(0, 10));
        } else {
            // For main quizzes, use all shuffled questions.
            setQuestionsForQuiz(shuffled);
        }
    }
  }, [quizStarted, quiz.questions, quiz.quizType]);


  const quizForClient = useMemo(() => ({
    ...quiz,
    questions: questionsForQuiz,
  }), [quiz, questionsForQuiz]);


  const handleStartQuiz = () => {
    setQuizStarted(true);
  };

  return (
    <>
      {quizStarted ? (
          <>
              <div className="text-center mb-8">
                <h1 className="font-headline text-4xl font-bold text-primary">{quiz.title}</h1>
                <p className="text-muted-foreground mt-2">{quiz.description}</p>
              </div>
              <QuizClient quiz={quizForClient} />
          </>
      ) : (
          <QuizLobby quiz={quiz} onStartQuiz={handleStartQuiz} />
      )}
    </>
  );
}
