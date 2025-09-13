
'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { QuizForm, type QuizFormData } from "../components/QuizForm";
import { getQuizzes, updateQuizzes } from '@/app/admin/actions';
import { useToast } from '@/hooks/use-toast';
import type { Quiz } from '@/lib/types';

export default function NewQuizPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isSaving, startSaving] = useTransition();
    
    const handleSave = (data: QuizFormData) => {
        startSaving(async () => {
            const existingQuizzes = await getQuizzes();
            
            // Check if any other quiz in the same discipline is already 'main'
            const isAnotherMainQuizPresent = existingQuizzes.some(
                q => q.discipline === data.discipline && q.quizType === 'main'
            );

            // If another main quiz exists, this new one must be simple.
            // Otherwise, it can be what the user selected, defaulting to 'main' if it's the first.
            const quizType = isAnotherMainQuizPresent ? 'simple' : 'main';

            const newQuiz: Quiz = {
                id: `quiz-${Date.now()}`,
                image: 'quiz-general', // default image
                ...data,
                questions: data.questions.map((q, index) => ({
                    ...q,
                    id: `q-${Date.now()}-${index}`
                })),
                quizType: quizType, // Set the determined quiz type
            };
            
            await updateQuizzes([...existingQuizzes, newQuiz]);

            toast({
                title: "Quiz Created!",
                description: `The quiz "${data.title}" has been saved.`
            });
            
            router.push('/admin/loksewa/quiz');
        });
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Create New Quiz</h1>
            <QuizForm onSave={handleSave} isSaving={isSaving} />
        </div>
    );
}
