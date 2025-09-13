
'use client';

import React from 'react';
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Semester, Material } from "@/lib/types";
import type { ContentData } from "@/lib/content";
import { BookOpen, PlusCircle } from "lucide-react";
import { MaterialInput } from "./MaterialInput";
import { Button } from '@/components/ui/button';

interface SemesterAccordionProps {
    courseId: string;
    semester: Semester;
    links: ContentData['courseMaterials'];
    children: React.ReactNode;
    onLinkChange: (id: string, value: string) => void;
    onSwitchChange: (id: string, checked: boolean) => void;
    onStatusTextChange: (id: string, text: string) => void;
    onMaterialNameChange: (materialId: string, newName: string) => void;
    onAddMaterial: (courseId: string, semesterId: number, subjectId: string | null, materialName: string, materialType: string) => void;
    onDeleteMaterial: (courseId: string, semesterId: number, subjectId: string | null, materialId: string) => void;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');

export function SemesterAccordion({ 
    courseId, 
    semester, 
    links,
    children,
    onLinkChange, 
    onSwitchChange, 
    onStatusTextChange,
    onMaterialNameChange,
    onAddMaterial,
    onDeleteMaterial,
}: SemesterAccordionProps) {
    
    const getMaterialLinkData = (materialId: string) => {
        return links[materialId];
    }
    
    const groupedMaterials = (semester.materials || []).reduce((acc, material) => {
        const type = material.type || 'custom';
        if (!acc[type]) {
            acc[type] = [];
        }
        acc[type].push(material);
        return acc;
    }, {} as Record<string, Material[]>);

    const standardTypes = ['syllabus', 'question_bank'];
    const customTypes = Object.keys(groupedMaterials).filter(type => !standardTypes.includes(type) && type !== 'notes' && type !== 'solution');
    
    const renderMaterialGroup = (type: string, materials: Material[]) => {
        if (!materials || materials.length === 0) return null;
        
        return (
            <div key={type} className="space-y-4 pt-4 border-t first:border-t-0 first:pt-0">
                <h4 className="font-semibold text-primary/90">{capitalize(type)}</h4>
                <div className="pl-4 space-y-3">
                    {materials.map(material => {
                        const linkData = getMaterialLinkData(material.id);
                        if (!linkData) return null;
                        return (
                            <MaterialInput 
                                key={material.id} 
                                label={material.name}
                                id={material.id}
                                nameValue={material.name}
                                linkValue={linkData.url || ''}
                                isComingSoon={linkData.isComingSoon || false}
                                statusText={linkData.statusText || ''}
                                onNameChange={onMaterialNameChange}
                                onLinkChange={onLinkChange}
                                onSwitchChange={onSwitchChange}
                                onStatusTextChange={onStatusTextChange}
                                onDelete={(materialId) => onDeleteMaterial(courseId, semester.id, null, materialId)}
                            />
                        );
                    })}
                    <Button size="sm" variant="outline" onClick={() => onAddMaterial(courseId, semester.id, null, `New ${capitalize(type)}`, type)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add New {capitalize(type)}
                    </Button>
                </div>
            </div>
        );
    };
    
    return (
        <AccordionItem value={`${courseId}-sem-${semester.id}`} className="border rounded-md">
            <AccordionTrigger className="px-4 py-2 hover:no-underline bg-secondary/20">
                 <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-primary/80"/>
                    <h3 className="font-semibold text-md">Semester {semester.id}</h3>
                </div>
            </AccordionTrigger>
            <AccordionContent className="p-4 border-t">
                <div className="space-y-4">
                     <h4 className="font-bold text-lg mb-2">General Semester Materials</h4>
                     <div className="space-y-3">
                        {renderMaterialGroup('syllabus', groupedMaterials['syllabus'] || [])}
                        {renderMaterialGroup('question_bank', groupedMaterials['question_bank'] || [])}

                        {customTypes.map(type => renderMaterialGroup(type, groupedMaterials[type] || []))}
                        
                         <div className="flex gap-2 flex-wrap pt-2">
                             {(!groupedMaterials['syllabus'] || groupedMaterials['syllabus'].length === 0) && (
                                <Button size="sm" variant="outline" onClick={() => onAddMaterial(courseId, semester.id, null, 'New Syllabus', 'syllabus')}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Syllabus
                                </Button>
                             )}
                             {(!groupedMaterials['question_bank'] || groupedMaterials['question_bank'].length === 0) && (
                                <Button size="sm" variant="outline" onClick={() => onAddMaterial(courseId, semester.id, null, 'New Question Bank', 'question_bank')}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Question Bank
                                </Button>
                             )}
                         </div>
                     </div>
                </div>
                {children}
            </AccordionContent>
        </AccordionItem>
    );
}
