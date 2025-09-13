
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Save, PlusCircle } from "lucide-react";
import { getContentData, updateContentData, type ContentData } from '@/lib/content';
import { getMcqData, updateMcqData } from '../../actions';
import { MaterialInput } from '../../ctevt/components/MaterialInput';
import { useToast } from '@/hooks/use-toast';
import { useImmer } from 'use-immer';
import type { McqCollection, McqCollectionFile } from '@/lib/types';
import { mcqCollections as staticMcqCollections } from '@/lib/data';


export default function LoksewaMcqsAdminPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [collections, setCollections] = useImmer<McqCollection[]>([]);
    const [links, setLinks] = useImmer<ContentData['mcqLinks']>({});

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [mcqData, contentData] = await Promise.all([
                getMcqData(),
                getContentData()
            ]);
            
            setCollections(mcqData.length > 0 ? mcqData : staticMcqCollections);
            setLinks(contentData.mcqLinks);

        } catch (error) {
            console.error("Failed to load initial data:", error);
            setCollections(staticMcqCollections);
            toast({
                title: "Error Loading Data",
                description: "Could not load existing MCQ data.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast, setCollections, setLinks]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleNameChange = (id: string, newName: string) => {
        setCollections(draft => {
            for (const collection of draft) {
                const file = collection.files.find(f => f.id === id);
                if (file) {
                    file.name = newName;
                    return;
                }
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

    const handleAddFile = (collectionId: string) => {
        setCollections(draft => {
            const collection = draft.find(c => c.id === collectionId);
            if (collection) {
                const newFile: McqCollectionFile = {
                    id: `mcq-${collection.id}-${Date.now()}`,
                    name: 'New MCQ Set',
                    url: '',
                };
                collection.files.push(newFile);
                 // Also add a default link entry
                setLinks(linkDraft => {
                    linkDraft[newFile.id] = { url: '', isComingSoon: false, statusText: 'Coming Soon' };
                });
            }
        });
    };

    const handleDeleteFile = (collectionId: string, fileId: string) => {
        if (!confirm('Are you sure you want to delete this file? This action is not final until you save.')) return;
        setCollections(draft => {
            const collection = draft.find(c => c.id === collectionId);
            if (collection) {
                collection.files = collection.files.filter(f => f.id !== fileId);
            }
        });
        setLinks(linkDraft => {
            delete linkDraft[fileId];
        });
    };


     const handleGlobalSave = async () => {
        setIsSaving(true);
        try {
            const currentContent = await getContentData();
            await Promise.all([
                updateMcqData(collections),
                updateContentData({ ...currentContent, mcqLinks: links })
            ]);
            
            toast({
                title: "Success!",
                description: "Loksewa MCQ collections and links have been updated.",
            });
        } catch (error) {
            toast({
                title: "Error!",
                description: `Failed to save MCQ data. ${(error as Error).message}`,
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

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Loksewa MCQs Management</h1>
                 <Button onClick={handleGlobalSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 animate-spin"/> : <Save className="mr-2"/>} 
                    {isSaving ? 'Saving...' : 'Save All Changes'}
                </Button>
            </div>

            <p className="text-muted-foreground">
                Manage the names and downloadable PDF files for MCQ collections for each discipline.
            </p>
            
            <Card>
                <CardHeader>
                    <CardTitle>MCQ QN. COLLECTION</CardTitle>
                    <CardDescription>Manage MCQ collections for various engineering disciplines.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    {collections.map((collection) => (
                    <div key={collection.id}>
                        <h2 className="font-headline text-2xl text-primary mb-4">{collection.discipline}</h2>
                        <div className="border rounded-md p-4 space-y-4">
                            <div className="divide-y">
                                {collection.files.map(file => (
                                    <MaterialInput
                                        key={file.id}
                                        label="MCQ File"
                                        id={file.id}
                                        nameValue={file.name}
                                        onNameChange={handleNameChange}
                                        linkValue={links[file.id]?.url || ''}
                                        isComingSoon={links[file.id]?.isComingSoon || false}
                                        statusText={links[file.id]?.statusText || 'Coming Soon'}
                                        onLinkChange={handleLinkChange}
                                        onSwitchChange={handleSwitchChange}
                                        onStatusTextChange={handleStatusTextChange}
                                        onDelete={() => handleDeleteFile(collection.id, file.id)}
                                    />
                                ))}
                            </div>
                            <Button size="sm" variant="outline" onClick={() => handleAddFile(collection.id)}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add File
                             </Button>
                        </div>
                    </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
