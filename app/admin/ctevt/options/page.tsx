
'use client';

import React, { useState, useEffect, useTransition, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import type { Course, Material } from '@/lib/types';
import { getCtvtData } from '../../actions';
import { addCustomMaterialToAction, deleteCustomMaterialAction } from './actions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type CustomMaterialEntry = {
  id: string;
  name: string;
  courseName: string;
  semesterId: number;
};

export default function CtevtOptionsPage() {
    const { toast } = useToast();
    const [courses, setCourses] = useState<Course[]>([]);
    const [customMaterials, setCustomMaterials] = useState<CustomMaterialEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, startSaving] = useTransition();
    const [isDeleting, startDeleting] = useTransition();


    const [materialName, setMaterialName] = useState('');
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [selectedSemesterId, setSelectedSemesterId] = useState<number | null>(null);

    const fetchCourses = useCallback(() => {
        setIsLoading(true);
        getCtvtData().then(data => {
            setCourses(data);

            const foundCustomMaterials: CustomMaterialEntry[] = [];
            data.forEach(course => {
                course.semesters.forEach(semester => {
                    semester.materials?.forEach(material => {
                        if (material.type.startsWith('custom-')) {
                            foundCustomMaterials.push({
                                id: material.id,
                                name: material.name,
                                courseName: course.name,
                                semesterId: semester.id,
                            });
                        }
                    });
                });
            });
            // To ensure unique entries by type, we can filter them here if needed, but for now we list all instances.
            setCustomMaterials(foundCustomMaterials);

            setIsLoading(false);
        });
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const selectedCourse = courses.find(c => c.id === selectedCourseId);

    const handleAddMaterial = () => {
        if (!materialName || !selectedCourseId || selectedSemesterId === null) {
            toast({
                title: "Error",
                description: "Please fill in all fields: Name, Course, and Semester.",
                variant: "destructive"
            });
            return;
        }

        startSaving(async () => {
            const result = await addCustomMaterialToAction({
                courseId: selectedCourseId,
                semesterId: selectedSemesterId,
                materialName: materialName
            });

            if (result.success) {
                toast({
                    title: "Success!",
                    description: `A new material item named "${materialName}" has been added to ${selectedCourse?.name} - Semester ${selectedSemesterId}. You can now manage its link on the 'CTEVT Resources' page.`,
                });
                setMaterialName('');
                setSelectedCourseId('');
                setSelectedSemesterId(null);
                fetchCourses(); 
            } else {
                toast({
                    title: "Error",
                    description: result.error || "Failed to add the custom material.",
                    variant: "destructive"
                });
            }
        });
    };
    
    const handleDeleteMaterial = (materialId: string) => {
        if (!confirm('Are you sure you want to delete this custom material instance permanently? This cannot be undone.')) {
            return;
        }
        startDeleting(async () => {
            const result = await deleteCustomMaterialAction({ materialId });
             if (result.success) {
                toast({
                    title: "Success!",
                    description: `The material has been deleted.`,
                });
                fetchCourses();
            } else {
                toast({
                    title: "Error",
                    description: result.error || "Failed to delete the custom material.",
                    variant: "destructive"
                });
            }
        });
    };


    if (isLoading && courses.length === 0) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Material Item</CardTitle>
                    <CardDescription>
                        Select a course and semester, then give your new material item a name. It will be created as a new 'custom' type and will immediately appear on the CTEVT Resources page for you to add a link.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="material-name">New Material Name</Label>
                        <Input
                            id="material-name"
                            placeholder='e.g., "Mini Solution" or "2079-82 Paper Solve"'
                            value={materialName}
                            onChange={(e) => setMaterialName(e.target.value)}
                        />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="course-select">Target Course</Label>
                            <Select onValueChange={(value) => { setSelectedCourseId(value); setSelectedSemesterId(null); }} value={selectedCourseId}>
                                <SelectTrigger id="course-select">
                                    <SelectValue placeholder="Select a course..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {courses.map(course => (
                                        <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="semester-select">Target Semester</Label>
                            <Select
                                onValueChange={(val) => setSelectedSemesterId(Number(val))}
                                value={selectedSemesterId?.toString()}
                                disabled={!selectedCourse}
                            >
                                <SelectTrigger id="semester-select">
                                    <SelectValue placeholder={selectedCourse ? "Select a semester..." : "Select a course first"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {selectedCourse?.semesters.map(semester => (
                                        <SelectItem key={semester.id} value={String(semester.id)}>
                                            Semester {semester.id}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                     <Button onClick={handleAddMaterial} disabled={isSaving || isLoading || !materialName || !selectedCourseId || selectedSemesterId === null}>
                        {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <PlusCircle className="mr-2" />}
                        Add Material to Semester
                    </Button>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Added Custom Materials</CardTitle>
                    <CardDescription>
                        Here is a list of all individual custom material items you've added. You can delete them from here.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Material Name</TableHead>
                                    <TableHead>Course</TableHead>
                                    <TableHead>Semester</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">
                                            <Loader2 className="mx-auto h-6 w-6 animate-spin"/>
                                        </TableCell>
                                    </TableRow>
                                ) : customMaterials.length > 0 ? (
                                    customMaterials.map(material => (
                                        <TableRow key={material.id}>
                                            <TableCell className="font-medium">{material.name}</TableCell>
                                            <TableCell>{material.courseName}</TableCell>
                                            <TableCell>Semester {material.semesterId}</TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-destructive h-8 w-8"
                                                    onClick={() => handleDeleteMaterial(material.id)}
                                                    disabled={isDeleting}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                     <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                            No custom materials have been added yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
