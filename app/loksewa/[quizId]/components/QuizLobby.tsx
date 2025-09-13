
'use client';

import type { Quiz } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, AlertTriangle, Timer, XCircle, ChevronRight, SkipForward } from "lucide-react";

export function QuizLobby({ quiz, onStartQuiz }: { quiz: Quiz, onStartQuiz: () => void }) {
    
    const rules = [
        {
            icon: Timer,
            text: `Each question has a 20-second time limit.`,
            color: "text-blue-500",
        },
        {
            icon: SkipForward,
            text: `The 'Skip' button will appear in the last 5 seconds.`,
            color: "text-blue-500",
        },
        {
            icon: CheckCircle2,
            text: `You get +2 marks for every correct answer.`,
            color: "text-green-500",
        },
        {
            icon: XCircle,
            text: `You lose 0.4 marks (20% of 2) for every incorrect answer.`,
            color: "text-red-500",
        },
        {
            icon: AlertTriangle,
            text: `No marks will be deducted for skipped or unanswered questions.`,
            color: "text-yellow-500",
        },
    ];

    const isSimpleQuiz = quiz.quizType === 'simple';
    const totalQuestions = quiz.questions.length;
    const questionsToAttempt = isSimpleQuiz ? 10 : totalQuestions;

    return (
        <div className="max-w-3xl mx-auto">
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-3xl md:text-4xl text-primary">{quiz.title}</CardTitle>
                    <CardDescription className="text-lg mt-2">
                        {quiz.description}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="bg-secondary/30 p-6 rounded-lg mb-6">
                        <h3 className="font-headline text-xl font-semibold mb-4 text-center">Quiz Rules</h3>
                        <ul className="space-y-3">
                            {rules.map((rule, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <rule.icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${rule.color}`} />
                                    <span className="text-muted-foreground">{rule.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                     <div className="text-center">
                        <p className="mb-4 text-muted-foreground">
                            {isSimpleQuiz ? (
                                <>You are attempting <strong>{questionsToAttempt} questions</strong> out of {totalQuestions}. Are you ready?</>
                            ) : (
                                <>You have <strong>{totalQuestions} questions</strong> to answer. Are you ready?</>
                            )}
                        </p>
                        <Button onClick={onStartQuiz} size="lg">
                            Start Quiz Now <ChevronRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
