
'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Course, Material } from "@/lib/types";
import type { ContentData } from "@/lib/content";
import { SemesterAccordion } from "./SemesterAccordion";
import { LucideIcon, Lightbulb, HardHat, CircuitBoard, Zap, Cog, Globe } from "lucide-react";
import { SubjectAccordion } from "./SubjectAccordion";

interface CourseAccordionProps {
    course: Course;
    links: ContentData['courseMaterials'];
    onLinkChange: (id: string, value: string) => void;
    onMaterialNameChange: (materialId: string, newName: string) => void;
    onAddMaterial: (courseId: string, semesterId: number, subjectId: string | null, materialName: string, materialType: string) => void;
    onDeleteMaterial: (courseId: string, semesterId: number, subjectId: string | null, materialId: string) => void;
    onSwitchChange: (id: string, checked: boolean) => void;
    onStatusTextChange: (id: string, text: string) => void;
}

const iconMap: { [key: string]: LucideIcon } = {
    Lightbulb,
    HardHat,
    CircuitBoard,
    Zap,
    Cog,
    Globe,
};

export function CourseAccordion({ 
    course, 
    links, 
    onLinkChange, 
    onMaterialNameChange, 
    onAddMaterial, 
    onDeleteMaterial, 
    onSwitchChange, 
    onStatusTextChange 
}: CourseAccordionProps) {
    const Icon = iconMap[course.icon] || Cog;
    
    return (
        <AccordionItem value={course.id} className="border rounded-lg">
            <AccordionTrigger className="p-4 hover:no-underline bg-secondary/50">
                <div className="flex items-center gap-3">
                    <Icon className="w-6 h-6 text-primary"/>
                    <h2 className="font-headline text-xl">{course.name}</h2>
                </div>
            </AccordionTrigger>
            <AccordionContent className="p-4 border-t">
                <Accordion type="single" collapsible className="space-y-2">
                    {course.semesters.map(semester => (
                        <SemesterAccordion 
                            key={semester.id} 
                            courseId={course.id} 
                            semester={semester}
                            links={links}
                            onLinkChange={onLinkChange}
                            onSwitchChange={onSwitchChange}
                            onMaterialNameChange={onMaterialNameChange}
                            onAddMaterial={onAddMaterial}
                            onDeleteMaterial={onDeleteMaterial}
                            onStatusTextChange={onStatusTextChange}
                        >
                             <Accordion type="single" collapsible className="space-y-2 mt-4">
                                {semester.subjects?.map(subject => (
                                     <SubjectAccordion
                                        key={subject.id}
                                        courseId={course.id}
                                        semesterId={semester.id}
                                        subject={subject}
                                        links={links}
                                        onLinkChange={onLinkChange}
                                        onSwitchChange={onSwitchChange}
                                        onStatusTextChange={onStatusTextChange}
                                        onMaterialNameChange={onMaterialNameChange}
                                        onAddMaterial={onAddMaterial}
                                        onDeleteMaterial={onDeleteMaterial}
                                    />
                                ))}
                            </Accordion>
                        </SemesterAccordion>
                    ))}
                </Accordion>
            </AccordionContent>
        </AccordionItem>
    )
}
