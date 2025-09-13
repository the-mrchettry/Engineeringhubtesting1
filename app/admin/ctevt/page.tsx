
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { Accordion } from '@/components/ui/accordion';
import { CourseAccordion } from './components/CourseAccordion';
import { updateContentData, type ContentData, getContentData } from '@/lib/content';
import { getCtvtData, updateCtvtData } from '../actions';
import type { Course, Material } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useImmer } from 'use-immer';
import { getInitialContentData } from '@/lib/initial-content';


export default function CtevtAdminPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [courses, setCourses] = useImmer<Course[]>([]);
    const [links, setLinks] = useImmer<ContentData>({ importantFiles: {}, courseMaterials: {}, mcqLinks: {}, oldQuestionLinks: {} });

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [courseData, storedContentData] = await Promise.all([
                getCtvtData(),
                getContentData(),
            ]);
            
            const initialContent = getInitialContentData();

            // Use live course data, fallback to initial if it's empty
            const coursesToUse = courseData.length > 0 ? courseData : initialContent.courses;

            // Merge the links. This ensures that even if courses are reset, the links are preserved.
            const mergedLinks: ContentData = {
                importantFiles: { ...initialContent.importantFiles, ...storedContentData.importantFiles },
                courseMaterials: { ...initialContent.courseMaterials, ...storedContentData.courseMaterials },
                mcqLinks: { ...initialContent.mcqLinks, ...storedContentData.mcqLinks },
                oldQuestionLinks: { ...initialContent.oldQuestionLinks, ...storedContentData.oldQuestionLinks },
            };

            setCourses(coursesToUse);
            setLinks(mergedLinks);

        } catch (error) {
            console.error("Failed to load initial data:", error);
            // Fallback to purely static/initial data on error
            const initialData = getInitialContentData();
            setCourses(initialData.courses);
            setLinks({
                 importantFiles: initialData.importantFiles,
                 courseMaterials: initialData.courseMaterials,
                 mcqLinks: initialData.mcqLinks,
                 oldQuestionLinks: initialData.oldQuestionLinks
            });
            toast({
                title: "Error Loading Data",
                description: "Could not load existing course data. Falling back to defaults.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast, setCourses, setLinks]);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const handleGlobalSave = async () => {
        setIsSaving(true);
        try {
            const coursesToSave = JSON.parse(JSON.stringify(courses));

            await Promise.all([
              updateCtvtData(coursesToSave),
              updateContentData(links)
            ]);
            
            toast({
                title: "Success!",
                description: "All CTEVT data and material links have been updated.",
            });
        } catch (error) {
             toast({
                title: "Error!",
                description: `Failed to save CTEVT data. ${(error as Error).message}`,
                variant: "destructive"
            });
            console.error("Error saving CTEVT data:", error);
        } finally {
            setIsSaving(false);
        }
    };


    const handleLinkChange = (id: string, value: string) => {
        setLinks(draft => {
            if (id === 'academic-calendar') {
                if (!draft.importantFiles['academic-calendar']) {
                    draft.importantFiles['academic-calendar'] = { url: '', isComingSoon: false, statusText: '' };
                }
                draft.importantFiles['academic-calendar']!.url = value;
            } else {
                if (!draft.courseMaterials[id]) {
                    draft.courseMaterials[id] = { url: '', isComingSoon: false, statusText: '' };
                }
                draft.courseMaterials[id].url = value;
            }
        });
    };

    const handleSwitchChange = (id: string, checked: boolean) => {
         setLinks(draft => {
             if (id === 'academic-calendar') {
                if (!draft.importantFiles['academic-calendar']) {
                    draft.importantFiles['academic-calendar'] = { url: '', isComingSoon: false, statusText: '' };
                }
                draft.importantFiles['academic-calendar']!.isComingSoon = checked;
            } else {
                if (!draft.courseMaterials[id]) {
                    draft.courseMaterials[id] = { url: '', isComingSoon: false, statusText: '' };
                }
                draft.courseMaterials[id].isComingSoon = checked;
            }
        });
    };
    
    const handleStatusTextChange = (id: string, text: string) => {
        setLinks(draft => {
             if (id === 'academic-calendar') {
                if (!draft.importantFiles['academic-calendar']) {
                    draft.importantFiles['academic-calendar'] = { url: '', isComingSoon: false, statusText: '' };
                }
                draft.importantFiles['academic-calendar']!.statusText = text;
            } else {
                if (!draft.courseMaterials[id]) {
                    draft.courseMaterials[id] = { url: '', isComingSoon: false, statusText: '' };
                }
                draft.courseMaterials[id].statusText = text;
            }
        });
    }

     const handleMaterialNameChange = (materialId: string, newName: string) => {
        setCourses(draft => {
            for (const course of draft) {
                for (const semester of course.semesters) {
                    if (semester.materials) {
                        const mat = semester.materials.find(m => m.id === materialId);
                        if (mat) {
                            mat.name = newName;
                            return;
                        }
                    }
                    if (semester.subjects) {
                        for (const subject of semester.subjects) {
                            const mat = subject.materials.find(m => m.id === materialId);
                            if (mat) {
                                mat.name = newName;
                                return;
                            }
                        }
                    }
                }
            }
        });
    };

    const handleAddMaterial = (courseId: string, semesterId: number, subjectId: string | null, materialName: string, materialType: string) => {
        const newId = `${materialType.replace(/ /g, '-')}-${Date.now()}`;
        
        let finalMaterialName = materialName;

        const newMaterial: Material = {
            id: newId,
            name: finalMaterialName,
            type: materialType as any
        };

        setCourses(draft => {
            const course = draft.find(c => c.id === courseId);
            if (!course) return;

            const semester = course.semesters.find(s => s.id === semesterId);
            if (!semester) return;

            if (subjectId) {
                const subject = semester.subjects?.find(sub => sub.id === subjectId);
                if (subject) {
                    if (!subject.materials) subject.materials = [];
                    subject.materials.push(newMaterial);
                }
            } else {
                if (!semester.materials) {
                    semester.materials = [];
                }
                semester.materials.push(newMaterial);
            }
        });

        setLinks(draft => {
            draft.courseMaterials[newId] = { url: '', isComingSoon: false, statusText: 'Coming Soon' };
        });
    };


    const handleDeleteMaterial = (courseId: string, semesterId: number, subjectId: string | null, materialId: string) => {
        if (!confirm('Are you sure you want to delete this material? This change is not final until you hit "Save All Changes".')) {
            return;
        }

        setCourses(draft => {
            const course = draft.find(c => c.id === courseId);
            if (!course) return;
            
            const semester = course.semesters.find(s => s.id === semesterId);
            if (!semester) return;

            if (subjectId) {
                const subject = semester.subjects?.find(s => s.id === subjectId);
                if (subject) {
                    subject.materials = subject.materials.filter(m => m.id !== materialId);
                }
            } else {
                if (semester.materials) {
                    semester.materials = semester.materials.filter(m => m.id !== materialId);
                }
            }
        });

        setLinks(draft => {
            delete draft.courseMaterials[materialId];
        });
    };


    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }
    
    const academicCalendarId = 'academic-calendar';
    const calendarLink = links.importantFiles[academicCalendarId];
    
    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">CTEVT Resources Management</h1>
                <Button onClick={handleGlobalSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                    Save All Changes
                </Button>
            </div>

            <p className="text-muted-foreground">
                Manage the download links, names, and materials for all courses. Add, delete, or rename materials and then click "Save All Changes" to make them permanent.
            </p>

            <Card>
                <CardHeader>
                    <CardTitle>Important Files</CardTitle>
                    <CardDescription>Update general-purpose links here. These links are saved with the main "Save All Changes" button.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                        <Label htmlFor={academicCalendarId}>2082/83 Academic Calendar Link</Label>
                        <div className="grid md:grid-cols-2 gap-4 items-start">
                             <Input
                                id={academicCalendarId}
                                placeholder="Enter Google Drive link here"
                                value={calendarLink?.url || ''}
                                onChange={(e) => handleLinkChange(academicCalendarId, e.target.value)}
                                disabled={calendarLink?.isComingSoon || false}
                                className="flex-grow"
                            />
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id={`${academicCalendarId}-switch`}
                                        checked={calendarLink?.isComingSoon || false}
                                        onCheckedChange={(checked) => handleSwitchChange(academicCalendarId, checked)}
                                    />
                                    <Label htmlFor={`${academicCalendarId}-switch`} className="text-sm font-normal text-muted-foreground">
                                        Mark as unavailable
                                    </Label>
                                </div>
                                {(calendarLink?.isComingSoon) && (
                                     <Input
                                        id={`${academicCalendarId}-status`}
                                        placeholder="e.g., Coming Soon"
                                        value={calendarLink?.statusText || ''}
                                        onChange={(e) => handleStatusTextChange(academicCalendarId, e.target.value)}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Course Materials</CardTitle>
                    <CardDescription>Update names, links, and add or remove materials for each course. Remember to save all changes using the button at the top.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" className="w-full space-y-4" collapsible>
                        {courses.map((course) => (
                            <CourseAccordion 
                                key={course.id} 
                                course={course} 
                                links={links.courseMaterials}
                                onLinkChange={handleLinkChange}
                                onSwitchChange={handleSwitchChange}
                                onMaterialNameChange={handleMaterialNameChange}
                                onAddMaterial={handleAddMaterial}
                                onDeleteMaterial={handleDeleteMaterial}
                                onStatusTextChange={handleStatusTextChange}
                            />
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
    );
}
