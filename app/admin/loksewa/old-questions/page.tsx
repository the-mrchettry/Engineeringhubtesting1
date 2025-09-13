
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save, PlusCircle } from "lucide-react";
import { getContentData, updateContentData, type ContentData } from '@/lib/content';
import { getOldQuestionData, updateOldQuestionData } from '../../actions';
import { MaterialInput } from '../../ctevt/components/MaterialInput';
import { useToast } from '@/hooks/use-toast';
import { useImmer } from 'use-immer';
import type { OldQuestionSet } from '@/lib/types';
import { oldQuestionSets as staticOldQuestionSets } from '@/lib/data';


export default function LoksewaOldQuestionsAdminPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [questionSets, setQuestionSets] = useImmer<OldQuestionSet[]>([]);
    const [links, setLinks] = useImmer<ContentData['oldQuestionLinks']>({});

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [qsData, contentData] = await Promise.all([
                getOldQuestionData(),
                getContentData()
            ]);
            
            setQuestionSets(qsData.length > 0 ? qsData : staticOldQuestionSets);
            setLinks(contentData.oldQuestionLinks);

        } catch (error) {
            console.error("Failed to load initial data:", error);
            setQuestionSets(staticOldQuestionSets);
            toast({
                title: "Error Loading Data",
                description: "Could not load existing old question data.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast, setQuestionSets, setLinks]);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const handleNameChange = (id: string, newName: string) => {
        setQuestionSets(draft => {
            const qSet = draft.find(q => q.id === id);
            if (qSet) {
                qSet.name = newName;
            }
        });
    };
    
    const handleLinkChange = (id: string, value: string) => {
        setLinks(draft => {
            if (!draft[id]) {
                draft[id] = { url: '', isComingSoon: false, statusText: 'Coming Soon' };
            }
            draft[id].url = value;
        });
    };

    const handleSwitchChange = (id: string, checked: boolean) => {
         setLinks(draft => {
            if (!draft[id]) {
                draft[id] = { url: '', isComingSoon: false, statusText: 'Coming Soon' };
            }
            draft[id].isComingSoon = checked;
        });
    };
    
    const handleStatusTextChange = (id: string, text: string) => {
        setLinks(draft => {
            if (!draft[id]) {
                draft[id] = { url: '', isComingSoon: false, statusText: 'Coming Soon' };
            }
            draft[id].statusText = text;
        });
    };

    const handleAddSet = (discipline: string) => {
        const newSet: OldQuestionSet = {
            id: `old-q-${discipline.toLowerCase().replace(' ', '-')}-${Date.now()}`,
            discipline: discipline,
            year: new Date().getFullYear(),
            name: `${discipline} Exam Paper - ${new Date().getFullYear()}`,
            url: '',
        };
        setQuestionSets(draft => {
            draft.push(newSet);
        });
        setLinks(draft => {
            draft[newSet.id] = { url: '', isComingSoon: false, statusText: 'Coming Soon' };
        });
    };

    const handleDeleteSet = (setId: string) => {
        if (!confirm('Are you sure you want to delete this question set? This action is not final until you save.')) return;
        setQuestionSets(draft => {
            const index = draft.findIndex(q => q.id === setId);
            if (index > -1) {
                draft.splice(index, 1);
            }
        });
        setLinks(draft => {
            delete draft[setId];
        });
    };

    const handleGlobalSave = async () => {
        setIsSaving(true);
        try {
            const currentContent = await getContentData();
            await Promise.all([
                updateOldQuestionData(questionSets),
                updateContentData({ ...currentContent, oldQuestionLinks: links })
            ]);
            
            toast({
                title: "Success!",
                description: "Loksewa Old Question sets and links have been updated.",
            });
        } catch (error) {
            toast({
                title: "Error!",
                description: `Failed to save old question data. ${(error as Error).message}`,
                variant: "destructive"
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }
    
    const groupedOldQuestions = questionSets.reduce((acc, q) => {
        (acc[q.discipline] = acc[q.discipline] || []).push(q);
        return acc;
    }, {} as Record<string, typeof questionSets>);

    Object.values(groupedOldQuestions).forEach(questions => {
        questions.sort((a, b) => (b.year || 0) - (a.year || 0));
    });

    const allDisciplines = [...new Set(staticOldQuestionSets.map(q => q.discipline))];


    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Loksewa Old Questions Management</h1>
                 <Button onClick={handleGlobalSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 animate-spin"/> : <Save className="mr-2"/>} 
                    {isSaving ? 'Saving...' : 'Save All Changes'}
                </Button>
            </div>

            <p className="text-muted-foreground">
                Manage the downloadable PDF files for old question sets for each discipline.
            </p>
            
            <Card>
                <CardHeader>
                    <CardTitle>Old Questions Set</CardTitle>
                    <CardDescription>Manage past exam papers for analysis and practice.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    {allDisciplines.map((discipline) => (
                        <div key={discipline}>
                            <h2 className="font-headline text-2xl text-primary mb-4">{discipline}</h2>
                            <div className="border rounded-md p-4 space-y-4">
                                <div className="divide-y">
                                    {(groupedOldQuestions[discipline] || []).map(qSet => (
                                        <MaterialInput
                                            key={qSet.id}
                                            label={`${discipline} Exam Paper`}
                                            id={qSet.id}
                                            nameValue={qSet.name}
                                            onNameChange={handleNameChange}
                                            linkValue={links[qSet.id]?.url || ''}
                                            isComingSoon={links[qSet.id]?.isComingSoon || false}
                                            statusText={links[qSet.id]?.statusText || 'Coming Soon'}
                                            onLinkChange={handleLinkChange}
                                            onSwitchChange={handleSwitchChange}
                                            onStatusTextChange={handleStatusTextChange}
                                            onDelete={() => handleDeleteSet(qSet.id)}
                                        />
                                    ))}
                                </div>
                                <Button size="sm" variant="outline" onClick={() => handleAddSet(discipline)}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Question Set
                                </Button>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
