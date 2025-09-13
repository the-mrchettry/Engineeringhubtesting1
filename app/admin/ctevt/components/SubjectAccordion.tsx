
'use client';

import React from 'react';
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MaterialInput } from "./MaterialInput";
import { Button } from '@/components/ui/button';
import { PlusCircle } from "lucide-react";
import type { ContentData } from "@/lib/content";
import type { Material, Subject } from '@/lib/types';


interface SubjectAccordionProps {
    courseId: string;
    semesterId: number;
    subject: Subject;
    links: ContentData['courseMaterials'];
    onLinkChange: (id: string, value: string) => void;
    onSwitchChange: (id: string, checked: boolean) => void;
    onStatusTextChange: (id: string, text: string) => void;
    onMaterialNameChange: (materialId: string, newName: string) => void;
    onAddMaterial: (courseId: string, semesterId: number, subjectId: string | null, materialName: string, materialType: string) => void;
    onDeleteMaterial: (courseId: string, semesterId: number, subjectId: string | null, materialId: string) => void;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');

export function SubjectAccordion({
    courseId,
    semesterId,
    subject,
    links,
    onLinkChange,
    onSwitchChange,
    onStatusTextChange,
    onMaterialNameChange,
    onAddMaterial,
    onDeleteMaterial
}: SubjectAccordionProps) {
    
    const getMaterialLinkData = (materialId: string) => {
        return links[materialId];
    }
    
    const groupedMaterials = (subject.materials || []).reduce((acc, material) => {
        const type = material.type || 'custom';
        if (!acc[type]) {
            acc[type] = [];
        }
        acc[type].push(material);
        return acc;
    }, {} as Record<string, Material[]>);
    
    const standardTypes = ['notes', 'solution'];
    const customTypes = Object.keys(groupedMaterials).filter(type => !standardTypes.includes(type));

    const renderMaterialGroup = (type: string, materials: Material[]) => (
        <div key={type} className="space-y-4 pt-4 border-t first:border-t-0 first:pt-0">
            <h5 className="font-semibold text-primary/80">{capitalize(type)}</h5>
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
                            onDelete={(materialId) => onDeleteMaterial(courseId, semesterId, subject.id, materialId)}
                        />
                    );
                })}
                <Button size="sm" variant="outline" onClick={() => onAddMaterial(courseId, semesterId, subject.id, `New ${capitalize(type)}`, type)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New {capitalize(type)}
                </Button>
            </div>
        </div>
    );


    return (
         <AccordionItem value={`subject-${subject.id}`} className="border rounded-md">
            <AccordionTrigger className="px-4 py-2 hover:no-underline bg-secondary/30">
                <h4 className="font-semibold text-primary/90">{subject.name}</h4>
            </AccordionTrigger>
             <AccordionContent className="p-4 border-t space-y-4">
                <div className="space-y-3">
                    {standardTypes.map(type => {
                        const materials = groupedMaterials[type] || [];
                        if (materials.length > 0) {
                            return renderMaterialGroup(type, materials);
                        }
                        return null;
                    })}
                     {customTypes.map(type => {
                        const materials = groupedMaterials[type] || [];
                        return renderMaterialGroup(type, materials);
                    })}
                </div>
                <div className="flex gap-2 flex-wrap pt-2">
                    {(!groupedMaterials['notes'] || groupedMaterials['notes'].length === 0) && <Button size="sm" variant="outline" onClick={() => onAddMaterial(courseId, semesterId, subject.id, 'New Notes', 'notes')}><PlusCircle className="mr-2 h-4 w-4" /> Add Notes</Button>}
                    {(!groupedMaterials['solution'] || groupedMaterials['solution'].length === 0) && <Button size="sm" variant="outline" onClick={() => onAddMaterial(courseId, semesterId, subject.id, 'New Solution', 'solution')}><PlusCircle className="mr-2 h-4 w-4" /> Add Solution</Button>}
                </div>
            </AccordionContent>
        </AccordionItem>
    );
}
