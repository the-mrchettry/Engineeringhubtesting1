

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Tag, CheckCircle, Info, Clock, Ban, Loader2, Trophy, Shield, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { getQuizAttempts } from '@/lib/quiz-attempts';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getQuizzes } from '@/app/admin/actions';
import type { Quiz } from '@/lib/types';


const MAX_ATTEMPTS = 2;

export default function QuizzesPage() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchAttempts = () => {
    if (user) {
      setQuizAttempts(getQuizAttempts(user.quizId));
    }
  };

   useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const quizzesData = await getQuizzes();
      // Filter quizzes that are not hidden and sort them
      const visibleQuizzes = quizzesData
        .filter(q => q.displayStatus !== 'not-showing')
        .sort((a, b) => {
            // First, sort by discipline
            const disciplineComparison = a.discipline.localeCompare(b.discipline);
            if (disciplineComparison !== 0) {
                return disciplineComparison;
            }
            // Within the same discipline, 'main' quiz comes first
            if (a.quizType === 'main' && b.quizType !== 'main') {
                return -1;
            }
            if (a.quizType !== 'main' && b.quizType === 'main') {
                return 1;
            }
            return 0; // Keep original order for simple quizzes
        });

      setQuizzes(visibleQuizzes);
      setIsLoading(false);
    }
    loadData();
  }, []);

  useEffect(() => {
    fetchAttempts();
    window.addEventListener('focus', fetchAttempts);
    return () => {
      window.removeEventListener('focus', fetchAttempts);
    };
  }, [user]);

  // Group quizzes by discipline for rendering
  const quizzesByDiscipline = quizzes.reduce((acc, quiz) => {
    (acc[quiz.discipline] = acc[quiz.discipline] || []).push(quiz);
    return acc;
  }, {} as Record<string, Quiz[]>);


  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="space-y-8">
      {!user ? (
        <>
            <Card className="text-center bg-secondary/50">
            <CardContent className="p-6">
                <h2 className="font-headline text-xl font-semibold">Ready to Test Your Knowledge?</h2>
                <p className="text-muted-foreground mt-2 mb-4">Get your free Quiz ID to start taking quizzes and track your progress.</p>
                <Button asChild>
                    <Link href="/register">Get Quiz ID</Link>
                </Button>
            </CardContent>
            </Card>
             <p className="text-center mt-4 text-sm text-muted-foreground">
                Already have a Quiz ID? <Link href="/login" className="text-primary font-medium hover:underline">Login here</Link>
            </p>
        </>
      ) : (
        <>
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Please Note</AlertTitle>
            <AlertDescription>
              Main Quizzes can only be attempted twice per day. Practice Quizzes have unlimited attempts.
            </AlertDescription>
        </Alert>
        {Object.keys(quizzesByDiscipline).length > 0 ? (
            Object.entries(quizzesByDiscipline).map(([discipline, disciplineQuizzes]) => (
                <Card key={discipline}>
                    <CardHeader>
                        <CardTitle>{discipline} Engineering Quizzes</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y">
                            {disciplineQuizzes.map((quiz) => {
                                const isMainQuiz = quiz.quizType === 'main';
                                const attempts = quizAttempts[quiz.id] || 0;
                                // Attempt limit only applies to main quizzes
                                const hasCompletedAttempts = isMainQuiz && attempts >= MAX_ATTEMPTS;
                                
                                let ActionComponent;

                                if (!user) {
                                    ActionComponent = (
                                        <Button asChild className="w-full sm:w-auto flex-shrink-0" variant="secondary">
                                            <Link href="/login">Login to Play</Link>
                                        </Button>
                                    );
                                } else if (quiz.displayStatus === 'coming-soon') {
                                    ActionComponent = (
                                        <div className="flex items-center gap-2 text-sm font-medium text-blue-600 bg-blue-100 dark:bg-blue-900/50 py-2 px-4 rounded-md w-full sm:w-auto justify-center">
                                            <Clock className="w-4 h-4" />
                                            <span>Coming Soon</span>
                                        </div>
                                    );
                                } else if (quiz.displayStatus === 'not-available') {
                                    ActionComponent = (
                                        <div className="flex items-center gap-2 text-sm font-medium text-gray-600 bg-gray-100 dark:bg-gray-900/50 py-2 px-4 rounded-md w-full sm:w-auto justify-center">
                                            <Ban className="w-4 h-4" />
                                            <span>Not Available</span>
                                        </div>
                                    );
                                } else if (hasCompletedAttempts) {
                                    ActionComponent = (
                                        <div className="flex items-center gap-2 text-sm font-medium text-green-600 bg-green-100 dark:bg-green-900/50 py-2 px-4 rounded-md w-full sm:w-auto justify-center">
                                            <CheckCircle className="w-4 h-4" />
                                            <span>Completed for today</span>
                                        </div>
                                    );
                                } else {
                                    const buttonText = isMainQuiz ? `Start Quiz (${MAX_ATTEMPTS - attempts} left)` : 'Start Practice';
                                    ActionComponent = (
                                        <Button asChild className="w-full sm:w-auto flex-shrink-0">
                                            <Link href={`/loksewa/${quiz.id}`}>
                                                {buttonText} <ArrowRight className="ml-2" />
                                            </Link>
                                        </Button>
                                    );
                                }

                                return (
                                    <div
                                        key={quiz.id}
                                        className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                                    >
                                        <div className="flex-grow">
                                            <h2 className="font-headline text-xl">{quiz.title}</h2>
                                            <p className="text-sm text-muted-foreground mb-2">{quiz.description}</p>
                                            
                                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                                 <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                                                    <Tag className="w-3 h-3" />
                                                    {quiz.discipline}
                                                </Badge>
                                                {isMainQuiz ? (
                                                    <Badge variant="default" className="flex items-center gap-1 w-fit bg-yellow-500 text-yellow-900 hover:bg-yellow-500/90">
                                                        <Trophy className="w-3 h-3" />
                                                        Main Quiz
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="flex items-center gap-1 w-fit">
                                                        <Shield className="w-3 h-3" />
                                                        Practice Quiz
                                                    </Badge>
                                                )}
                                            </div>
                                             {quiz.displayStatus === 'published' && (
                                                 <div className={`mt-2 text-xs p-2 rounded-md ${isMainQuiz ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'}`}>
                                                    {isMainQuiz ? "यो क्विजमा join गरे मात्र leaderboard मा show हुन्छ।" : "यो join गरेc हजुरको results leaderboard मा show हुने छैन।"}
                                                </div>
                                             )}
                                        </div>
                                       {ActionComponent}
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            ))
        ) : (
             <Card>
                <CardContent className="p-10 text-center">
                    <p className="text-muted-foreground">No quizzes are available at this time. Please check back later.</p>
                </CardContent>
            </Card>
        )}
        </>
      )}
    </div>
  );
}
