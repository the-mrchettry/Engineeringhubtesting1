
'use client';

import { Suspense, useEffect, useState } from 'react';
import { notFound, useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, XCircle, Trophy, User, Clock, Hash, Star, AlertTriangle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import type { Quiz, LeaderboardEntry } from '@/lib/types';
import { getLeaderboardAction, getQuizzesAction } from '../../actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type Results = {
    score: number;
    totalPossibleScore: number;
    correctAnswers: number;
    incorrectAnswers: number;
    skipped: number;
    totalQuestions: number;
    percentage: number;
    timeTaken: number;
    leaderboardUpdated?: boolean;
};

const formatTime = (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.round(totalSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

function ResultsDisplay() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const quizId = params.quizId as string;
    
    const [results, setResults] = useState<Results | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [userRank, setUserRank] = useState<number | null>(null);

    useEffect(() => {
        if (!quizId || !user) return;

        const loadData = async () => {
            const quizzes = await getQuizzesAction();
            const foundQuiz = quizzes.find((q) => q.id === quizId);

            if (!foundQuiz) {
                setIsLoading(false);
                notFound();
                return;
            }
            setQuiz(foundQuiz);

            const storedResults = sessionStorage.getItem(`quiz_results_${quizId}`);
            if (storedResults) {
                try {
                    const parsedResults: Results = JSON.parse(storedResults);
                    setResults(parsedResults);

                    // Fetch leaderboard only if it's a main quiz, to find rank
                    if(foundQuiz.quizType === 'main') {
                        getLeaderboardAction(foundQuiz.discipline).then(leaderboard => {
                            const currentUserEntry = leaderboard.find(entry => entry.userId === user.quizId);
                            if (currentUserEntry) {
                                setUserRank(currentUserEntry.rank);
                            }
                            setIsLoading(false);
                        });
                    } else {
                        setIsLoading(false);
                    }
                    
                } catch (e) {
                    console.error("Failed to parse results from session storage", e);
                    router.replace(`/loksewa/quizzes`);
                }
            } else {
                router.replace(`/loksewa/quizzes`);
                return;
            }
        };

        loadData();

    }, [quizId, router, user]);


    if (isLoading) {
        return <ResultsPageSkeleton />;
    }

    if (!quiz || !results || !user) {
        return <p>Could not load quiz results. Please try taking the quiz again.</p>;
    }
    
    const resultItems = [
        { icon: Hash, label: "Rank", value: userRank ? `#${userRank}` : "N/A", color: "text-yellow-500", hidden: quiz.quizType !== 'main' },
        { icon: User, label: "Name", value: user.fullName, color: "text-blue-500" },
        { icon: Star, label: "Score", value: results.score.toFixed(2), color: "text-primary" },
        { icon: CheckCircle, label: "Correct Answers", value: results.correctAnswers, color: "text-green-500" },
        { icon: XCircle, label: "Incorrect Answers", value: results.incorrectAnswers, color: "text-red-500" },
        { icon: Clock, label: "Time Taken", value: formatTime(results.timeTaken), color: "text-gray-500" },
    ];

    return (
        <>
        <div className="container mx-auto px-4 py-8 md:py-12">
            <div className="text-center mb-8">
                <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">Your Quiz Result</h1>
                <p className="text-lg text-muted-foreground mt-2">{quiz.title}</p>
            </div>
            
            {quiz.quizType === 'simple' ? (
                 <Alert variant="default" className="max-w-2xl mx-auto mb-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                    <Info className="h-4 w-4 text-blue-500" />
                    <AlertTitle className="text-blue-700 dark:text-blue-300">Practice Quiz Completed</AlertTitle>
                    <AlertDescription className="text-blue-600 dark:text-blue-400">
                        You joined a Simple Quiz, so your score will not be shown on the leaderboard. To have your score shown, please join a Main Quiz.
                    </AlertDescription>
                </Alert>
            ) : results.leaderboardUpdated === false ? (
                <Alert variant="destructive" className="max-w-2xl mx-auto mb-6">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Leaderboard Not Updated</AlertTitle>
                    <AlertDescription>
                        Your score was not higher than your previous best, so it was not saved to the leaderboard.
                    </AlertDescription>
                </Alert>
            ) : null}

            <Card className="max-w-2xl mx-auto">
                 <CardHeader>
                    <CardTitle className="font-headline">Performance Scorecard</CardTitle>
                    <CardDescription>Here is a detailed breakdown of your performance in this quiz.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="divide-y">
                        {resultItems.filter(item => !item.hidden).map((item, index) => (
                             <div key={index} className="flex items-center justify-between p-4">
                                <div className="flex items-center gap-4">
                                    <item.icon className={`w-6 h-6 ${item.color}`}/>
                                    <span className="font-medium text-muted-foreground">{item.label}</span>
                                </div>
                                <span className={`font-bold text-lg ${item.label === 'Score' || item.label === 'Rank' ? item.color : ''}`}>
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            
            <div className="text-center mt-8 space-x-4">
                <Button asChild>
                    <Link href="/loksewa/quizzes">
                        Try another quiz
                    </Link>
                </Button>
                {quiz.quizType === 'main' && (
                    <Button asChild variant="outline">
                        <Link href={`/loksewa?discipline=${quiz.discipline}`}>
                            View Leaderboard
                        </Link>
                    </Button>
                )}
            </div>
        </div>
        </>
    );
}

function ResultsPageSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8 md:py-12">
            <div className="text-center mb-8">
                <Skeleton className="h-16 w-16 rounded-full mx-auto mb-4"/>
                <Skeleton className="h-12 w-3/4 mx-auto mb-2"/>
                <Skeleton className="h-6 w-1/2 mx-auto"/>
            </div>
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </CardContent>
            </Card>
        </div>
    );
}

export default function Page() {
  return (
    <Suspense fallback={<ResultsPageSkeleton />}>
        <ResultsDisplay />
    </Suspense>
  )
}
