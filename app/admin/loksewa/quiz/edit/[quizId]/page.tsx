

'use client';

import { useParams, useRouter } from 'next/navigation';
import { QuizForm, type QuizFormData } from '../../components/QuizForm';
import { useEffect, useState, useTransition } from 'react';
import type { Quiz } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { getQuizzes, updateQuizzes } from '@/app/admin/actions';
import { useToast } from '@/hooks/use-toast';

export default function EditQuizPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const { quizId } = params;

    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [allQuizzes, setAllQuizzes] = useState<Quiz[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, startSaving] = useTransition();

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const quizzesData = await getQuizzes();
            setAllQuizzes(quizzesData);
            const foundQuiz = quizzesData.find(q => q.id === quizId);
            if (foundQuiz) {
                setQuiz(foundQuiz);
            }
            setLoading(false);
        };
        loadData();
    }, [quizId]);

    const handleSave = (data: QuizFormData) => {
        startSaving(async () => {
            let leaderboardMaintained = false;
            const updatedQuizzes = allQuizzes.map(q => {
                if (q.id === quizId) {
                    // If the discipline is changing, the old discipline might need a new 'main' quiz.
                    // This logic is complex, for now, we assume discipline doesn't change or handle it manually.
                    // Keep the current quizType unless it's the only one for a new discipline.
                     const originalQuiz = allQuizzes.find(oq => oq.id === quizId);
                    
                    if (originalQuiz?.discipline !== data.discipline) {
                        // Discipline has changed.
                        // Check if the new discipline has any quizzes. If not, this becomes main.
                        const hasOtherQuizzesInNewDiscipline = allQuizzes.some(aq => aq.discipline === data.discipline && aq.id !== quizId);
                        if (!hasOtherQuizzesInNewDiscipline) {
                            data.quizType = 'main';
                        } else {
                            data.quizType = 'simple';
                        }
                    }

                    return { ...q, ...data };
                }
                return q;
            });
            
             // Ensure there's at least one 'main' quiz per discipline if quizzes exist for it
            const quizzesByDiscipline: Record<string, Quiz[]> = updatedQuizzes.reduce((acc, q) => {
                (acc[q.discipline] = acc[q.discipline] || []).push(q);
                return acc;
            }, {} as Record<string, Quiz[]>);

            for (const discipline in quizzesByDiscipline) {
                const disciplineQuizzes = quizzesByDiscipline[discipline];
                const hasMainQuiz = disciplineQuizzes.some(q => q.quizType === 'main');
                if (!hasMainQuiz && disciplineQuizzes.length > 0) {
                    // If no main quiz, make the first one main
                    const firstQuizId = disciplineQuizzes[0].id;
                    const index = updatedQuizzes.findIndex(q => q.id === firstQuizId);
                    if (index !== -1) {
                         updatedQuizzes[index].quizType = 'main';
                    }
                }
            }


            await updateQuizzes(updatedQuizzes);
            toast({
                title: "Success!",
                description: `Quiz "${data.title}" has been updated.`
            });
            router.push('/admin/loksewa/quiz');
        });
    };
    
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-4">Loading quiz data...</p>
            </div>
        );
    }

    if (!quiz) {
        return <p>Quiz not found.</p>;
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Edit Quiz: {quiz.title}</h1>
            <QuizForm onSave={handleSave} quiz={quiz} isSaving={isSaving} />
        </div>
    );
}
