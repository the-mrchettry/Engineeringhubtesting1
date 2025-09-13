

'use client';

import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Loader2, Save, Trash2, Eye, EyeOff, Trophy, Shield, Ban, Tag } from 'lucide-react';
import type { Quiz } from '@/lib/types';
import { getQuizzes, updateQuizzes } from '../../actions';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { courses } from '@/lib/data';
import { Badge } from '@/components/ui/badge';

// Get unique disciplines, excluding "All"
const uniqueDisciplines = [...new Set(courses.map(c => c.name.replace(' Engineering', '')))].filter(c => c !== 'All');

export default function LoksewaQuizAdminPage() {
    const { toast } = useToast();
    const [allQuizzes, setAllQuizzes] = useState<Quiz[]>([]);
    const [mainQuizSelections, setMainQuizSelections] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, startSaving] = useTransition();

    useEffect(() => {
        const loadQuizzes = async () => {
            setIsLoading(true);
            const data = await getQuizzes();
            setAllQuizzes(data);
            
            // Initialize main quiz selections from the loaded data
            const selections: Record<string, string> = {};
            data.forEach(quiz => {
                if (quiz.quizType === 'main') {
                    selections[quiz.discipline] = quiz.id;
                }
            });
            setMainQuizSelections(selections);
            
            setIsLoading(false);
        };
        loadQuizzes();
    }, []);

    const handleStatusChange = (quizId: string, status: Quiz['displayStatus']) => {
        setAllQuizzes(currentQuizzes =>
            currentQuizzes.map(q => q.id === quizId ? { ...q, displayStatus: status } : q)
        );
    };

    const handleMainQuizSelect = (discipline: string, quizId: string) => {
        setMainQuizSelections(prev => ({
            ...prev,
            [discipline]: quizId,
        }));
    };
    
    const handleSave = () => {
        startSaving(async () => {
            // Create a new quizzes array with updated quizType based on selections
            const updatedQuizzes = allQuizzes.map(quiz => {
                const mainQuizIdForDiscipline = mainQuizSelections[quiz.discipline];
                const newType = quiz.id === mainQuizIdForDiscipline ? 'main' : 'simple';
                return { ...quiz, quizType: newType };
            });

            setAllQuizzes(updatedQuizzes); // Update local state to reflect the change immediately
            await updateQuizzes(updatedQuizzes);
            toast({
                title: "Success!",
                description: "Quiz settings have been updated."
            });
        });
    };

    const handleDelete = (quizId: string) => {
        if (!confirm('Are you sure you want to delete this quiz? This action is permanent and cannot be undone.')) return;
        
        startSaving(async () => {
            const updatedQuizzes = allQuizzes.filter(q => q.id !== quizId);
            setAllQuizzes(updatedQuizzes);
            await updateQuizzes(updatedQuizzes);
            toast({
                title: "Quiz Deleted",
                description: "The quiz has been permanently removed.",
                variant: "destructive"
            });
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    const firstDiscipline = uniqueDisciplines[0] || '';

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Loksewa Quiz Management</h1>
                <div className="flex gap-2">
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                        Save Changes
                    </Button>
                    <Button asChild>
                        <Link href="/admin/loksewa/quiz/new">
                            <PlusCircle className="mr-2"/> Create New Quiz
                        </Link>
                    </Button>
                </div>
            </div>

            <p className="text-muted-foreground">
                Manage all quizzes for each discipline. Select one quiz per discipline to be the 'Main Quiz' for the leaderboard. The main quiz will always appear first.
            </p>

            <Tabs defaultValue={firstDiscipline} className="w-full">
                <TabsList>
                    {uniqueDisciplines.map(discipline => (
                        <TabsTrigger key={discipline} value={discipline}>{discipline}</TabsTrigger>
                    ))}
                </TabsList>
                
                {uniqueDisciplines.map(discipline => {
                    const disciplineQuizzes = allQuizzes
                        .filter(q => q.discipline === discipline)
                        .sort((a, b) => {
                            const selectedMainId = mainQuizSelections[discipline];
                            if (a.id === selectedMainId) return -1;
                            if (b.id === selectedMainId) return 1;
                            // Keep original order for other quizzes
                            return 0;
                        });

                    return (
                        <TabsContent key={discipline} value={discipline}>
                            <Card>
                                <CardHeader>
                                    <CardTitle>{discipline} Engineering Quizzes</CardTitle>
                                    <CardDescription>Select one quiz to be the main competitive quiz. Others will be for practice.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <RadioGroup
                                        value={mainQuizSelections[discipline]}
                                        onValueChange={(quizId) => handleMainQuizSelect(discipline, quizId)}
                                    >
                                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                            {disciplineQuizzes.map(quiz => {
                                                 const isSelectedAsMain = mainQuizSelections[discipline] === quiz.id;

                                                return (
                                                <Card key={quiz.id} className="flex flex-col relative">
                                                    <div className="absolute top-4 left-4 z-10">
                                                        <RadioGroupItem value={quiz.id} id={quiz.id}/>
                                                    </div>
                                                    <Label htmlFor={quiz.id} className="absolute inset-0 cursor-pointer"></Label>
                                                    <CardHeader className="pt-12">
                                                        <CardTitle>{quiz.title}</CardTitle>
                                                        <CardDescription>{quiz.description}</CardDescription>
                                                    </CardHeader>
                                                    <CardContent className="flex flex-col gap-4 flex-grow z-10">
                                                        <div className="text-sm text-muted-foreground">
                                                            <strong>Questions:</strong> {quiz.questions.length}
                                                        </div>
                                                        <div>
                                                            <Select onValueChange={(value) => handleStatusChange(quiz.id, value as Quiz['displayStatus'])} defaultValue={quiz.displayStatus}>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Select status" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="published"><Eye className="mr-2 h-4 w-4 inline-block"/> Published</SelectItem>
                                                                    <SelectItem value="coming-soon"><EyeOff className="mr-2 h-4 w-4 inline-block"/> Coming Soon</SelectItem>
                                                                    <SelectItem value="not-available"><Ban className="mr-2 h-4 w-4 inline-block"/> Not Available</SelectItem>
                                                                    <SelectItem value="not-showing"><EyeOff className="mr-2 h-4 w-4 inline-block"/> Not Showing</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-2 mt-2">
                                                             <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                                                                <Tag className="w-3 h-3" />
                                                                {quiz.discipline}
                                                            </Badge>
                                                            {isSelectedAsMain ? (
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
                                                             <div className={`mt-2 text-xs p-2 rounded-md ${isSelectedAsMain ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'}`}>
                                                                {isSelectedAsMain ? "यो क्विजमा join गरे मात्र leaderboard मा show हुन्छ।" : "यो join गरेc हजुरको results leaderboard मा show हुने छैन।"}
                                                            </div>
                                                         )}
                                                        <div className="mt-auto pt-4 flex gap-2">
                                                            <Button asChild variant="outline" className="w-full">
                                                                <Link href={`/admin/loksewa/quiz/edit/${quiz.id}`}>
                                                                    <Edit className="mr-2" /> Edit
                                                                </Link>
                                                            </Button>
                                                            <Button onClick={() => handleDelete(quiz.id)} variant="destructive" size="icon" disabled={isSaving}>
                                                                <Trash2 className="h-4 w-4"/>
                                                                <span className="sr-only">Delete</span>
                                                            </Button>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            )})}
                                        </div>
                                    </RadioGroup>
                                    {disciplineQuizzes.length === 0 && (
                                        <p className="text-center text-muted-foreground py-10">
                                            No quizzes found for this discipline. <Link href="/admin/loksewa/quiz/new" className="text-primary hover:underline">Create one now</Link>.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    )
                })}
            </Tabs>
        </div>
    );
}
