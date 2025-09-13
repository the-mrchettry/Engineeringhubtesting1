
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Quiz, MCQ, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, TimerIcon, SkipForward, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { calculateAndSaveResultsAction } from "../../actions";
import { useToast } from "@/hooks/use-toast";
import { recordQuizAttempt } from "@/lib/quiz-attempts";

type UserAnswers = {
  [key: string]: string;
};

const QUESTION_TIME_LIMIT = 20; // 20 seconds per question

export function QuizClient({ quiz }: { quiz: Quiz }) {
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();


  const handleNext = () => {
    // Add time spent on the current question to the total
    setTotalTimeSpent(prevTime => prevTime + (QUESTION_TIME_LIMIT - timeLeft));

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeLeft(QUESTION_TIME_LIMIT); // Reset timer for next question
    } else {
      handleSubmit(); 
    }
  };

  useEffect(() => {
    if (timeLeft <= 0) {
      handleNext();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, currentQuestionIndex]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to submit a quiz.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    
    // Immediately record the attempt on the client-side before submitting.
    recordQuizAttempt(user.quizId, quiz.id);

    const finalTime = totalTimeSpent + (QUESTION_TIME_LIMIT - timeLeft);

    const result = await calculateAndSaveResultsAction(quiz.id, answers, finalTime, user);
    
    if (result.success && result.results) {
        // Store results in sessionStorage to pass to the results page
        sessionStorage.setItem(`quiz_results_${quiz.id}`, JSON.stringify(result.results));
        router.push(`/loksewa/${quiz.id}/results`);
    } else {
        toast({ title: "Submission Failed", description: result.error || "Could not save your results.", variant: "destructive" });
        setIsSubmitting(false);
    }
  };
  
  if (!quiz.questions || quiz.questions.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p>Loading Questions...</p>
        </div>
    )
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;
  const timerProgress = (timeLeft / QUESTION_TIME_LIMIT) * 100;
  const isTimeLow = timeLeft <= 5;

  return (
    <div className="max-w-3xl mx-auto">
      <Progress value={progress} className="mb-2" />
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted-foreground">
          Question {currentQuestionIndex + 1} of {quiz.questions.length}
        </p>
        <div className={cn("flex items-center gap-2 text-sm font-medium", isTimeLow ? "text-destructive" : "text-green-500")}>
            <TimerIcon className="w-4 h-4" />
            <span>{timeLeft}s</span>
        </div>
      </div>
      <Progress 
        value={timerProgress} 
        className={cn("h-1 mb-6", isTimeLow ? "bg-destructive/20" : "bg-green-500/20")}
        indicatorClassName={cn(isTimeLow ? "bg-destructive" : "bg-green-500")}
      />


      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl select-none">{currentQuestion.question}</CardTitle>
          <CardDescription>Select one of the options below.</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={answers[currentQuestion.id] || ""}
            onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
            className="space-y-4"
          >
            {currentQuestion.options.map((option, index) => (
              <Label
                key={index}
                className="flex items-center space-x-3 p-4 border rounded-md has-[:checked]:bg-secondary has-[:checked]:border-primary transition-all cursor-pointer select-none"
              >
                <RadioGroupItem value={option} id={`${currentQuestion.id}-${index}`} />
                <span className="font-normal">{option}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
      <div className="mt-6 flex items-center justify-end gap-4">
        {isTimeLow && !isLastQuestion && (
            <Button onClick={handleNext} variant="outline" disabled={isSubmitting}>
                <SkipForward className="mr-2 h-4 w-4" />
                Skip
            </Button>
        )}
        {isLastQuestion ? (
          <Button onClick={handleSubmit} disabled={!answers[currentQuestion.id] || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Submitting...' : 'Finish & See Results'}
          </Button>
        ) : (
          <Button onClick={handleNext} disabled={!answers[currentQuestion.id] || isSubmitting}>
            Next Question <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
