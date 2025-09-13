

'use client';

import { notFound, useParams } from "next/navigation";
import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileText, HelpCircle, GraduationCap, BookCopy, Clock, Loader2, Star } from "lucide-react";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import type { Material, Subject, Course, Semester } from "@/lib/types";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ServicesSection } from "@/components/common/ServicesSection";
import { ContactSection } from "@/components/common/ContactSection";
import { Badge } from "@/components/ui/badge";
import { getContentData, type ManagedLink } from "@/lib/content";
import { AboutSection } from "@/components/common/AboutSection";

const materialIcons = {
    syllabus: BookCopy,
    notes: FileText,
    question_bank: HelpCircle,
    solution: GraduationCap,
    default: Star, // Default icon for custom types
};

const MaterialListItem = ({ material, materialData }: { material: Material, materialData: ManagedLink | undefined }) => {
    const isComingSoon = materialData?.isComingSoon ?? false;
    const url = materialData?.url || '#';
    const isAvailable = url && url !== '#' && !isComingSoon;
    const statusText = materialData?.statusText || 'Coming Soon';

    return (
        <div className="flex items-center justify-between p-3 bg-secondary/50 hover:bg-secondary/70 dark:hover:bg-secondary/40 hover:shadow-md transition-all duration-200 rounded-md my-1 border group">
            <span className="font-medium">{material.name}</span>
            {isComingSoon || !isAvailable ? (
                 <Badge variant="outline" className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    {statusText}
                </Badge>
            ) : (
                <Button asChild variant="ghost" size="sm" className="group-hover:text-secondary-foreground hover:bg-orange-500 hover:text-white">
                    <a href={url} download target="_blank" rel="noopener noreferrer">
                        <Download className="mr-2 h-4 w-4" />
                        Download
                    </a>
                </Button>
            )}
        </div>
    );
};


const MaterialsAccordion = ({ title, icon: Icon, children, hasContent }: { title: string; icon: React.ElementType, children: React.ReactNode, hasContent: boolean }) => {
    if (!hasContent) return null;
    return (
        <AccordionItem value={title.toLowerCase().replace(/\s/g, '-')} className="border-none mb-4">
            <AccordionTrigger className="hover:no-underline bg-card p-4 rounded-lg shadow hover:bg-card/90 transition-colors border">
                <div className="flex items-center gap-3">
                    <Icon className="w-6 h-6 text-primary" />
                    <h2 className="font-headline text-xl">{title}</h2>
                </div>
            </AccordionTrigger>
            <AccordionContent className="bg-card/50 mt-2 p-4 rounded-lg">
                <div className="divide-y pt-2">
                    {children}
                </div>
            </AccordionContent>
        </AccordionItem>
    );
};


export default function SemesterPage() {
  const params = useParams<{ course: string; semester: string }>();
  const [links, setLinks] = useState<Record<string, ManagedLink>>({});
  const [course, setCourse] = useState<Course | null>(null);
  const [semester, setSemester] = useState<Semester | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const allMaterials = useMemo(() => {
    const materials: { [key: string]: { subjectName: string; materials: Material[] }[] } = {
        Syllabus: [],
        Notes: [],
        'Question Banks': [],
        Solutions: [],
    };
    
    if (!semester) return { grouped: materials, custom: [] };

    const processMaterial = (m: Material, subjectName: string = 'General') => {
        switch (m.type) {
            case 'syllabus':
                materials.Syllabus.push({ subjectName, materials: [m] });
                break;
            case 'notes':
                materials.Notes.push({ subjectName, materials: [m] });
                break;
            case 'question_bank':
                materials['Question Banks'].push({ subjectName, materials: [m] });
                break;
            case 'solution':
                materials.Solutions.push({ subjectName, materials: [m] });
                break;
            default:
                // Handle custom materials
                const customTypeName = m.type.startsWith('custom-') ? m.type.replace('custom-', '').replace(/-/g, ' ') : m.type;
                const capitalizedCustomName = customTypeName.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

                if (!materials[capitalizedCustomName]) {
                    materials[capitalizedCustomName] = [];
                }
                materials[capitalizedCustomName].push({ subjectName, materials: [m] });
                break;
        }
    };
    
    // Process semester-level materials
    semester.materials?.forEach(m => processMaterial(m));

    // Process subject-level materials
    semester.subjects?.forEach(s => {
        s.materials.forEach(m => processMaterial(m, s.name));
    });

    // Group subject materials
    Object.keys(materials).forEach(key => {
        const grouped = materials[key].reduce((acc, current) => {
            const existing = acc.find(item => item.subjectName === current.subjectName);
            if (existing) {
                existing.materials.push(...current.materials);
            } else {
                acc.push({ subjectName: current.subjectName, materials: [...current.materials] });
            }
            return acc;
        }, [] as { subjectName: string; materials: Material[] }[]);
        materials[key] = grouped;
    });

    const standardKeys = ['Syllabus', 'Notes', 'Question Banks', 'Solutions'];
    const customMaterials = Object.keys(materials)
        .filter(key => !standardKeys.includes(key) && materials[key].length > 0)
        .map(key => ({
            title: key,
            groups: materials[key],
            icon: materialIcons.default
        }));

    return { grouped: materials, custom: customMaterials };

  }, [semester]);

  useEffect(() => {
    const loadData = async () => {
        setIsLoading(true);
        const courseId = params.course;
        const semesterId = parseInt(params.semester, 10);

        const response = await fetch('/api/ctevt-data');
        const data = await response.json();
        const foundCourse = data.courses.find((c: Course) => c.id === courseId);
        
        if (foundCourse) {
            setCourse(foundCourse);
            const foundSemester = foundCourse.semesters.find((s: Semester) => s.id === semesterId);
            setSemester(foundSemester || null);
        } else {
            setCourse(null);
            setSemester(null);
        }
        
        const contentData = await getContentData();
        setLinks(contentData.courseMaterials);
        
        setIsLoading(false);
    };

    loadData();
  }, [params.course, params.semester]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>;
  }
  
  if (!course || !semester) {
    notFound();
  }


  return (
    <>
    <div className="bg-gradient-to-br from-background to-secondary/40 min-h-[calc(100vh-var(--header-height))]">
        <div className="container mx-auto px-4 py-8 md:py-12">
        <Breadcrumb className="mb-6">
            <BreadcrumbList>
            <BreadcrumbItem>
                <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
                </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
                <BreadcrumbLink asChild>
                <Link href="/ctevt">CTEVT</Link>
                </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
                <BreadcrumbLink asChild>
                <Link href={`/ctevt/${course.id}`}>{course.name}</Link>
                </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">Semester {semester.id}</BreadcrumbPage>
            </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
        
        <div className="text-center mb-8">
            <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
            Semester {semester.id}
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
                Materials for {course.name}
            </p>
        </div>

            <div className="p-0 md:p-0">
                <Accordion type="multiple" className="w-full">
                    
                    <MaterialsAccordion title="Syllabus" icon={materialIcons.syllabus} hasContent={allMaterials.grouped.Syllabus.length > 0}>
                        {allMaterials.grouped.Syllabus[0]?.materials.map(m => <MaterialListItem key={m.id} material={m} materialData={links[m.id]}/>)}
                    </MaterialsAccordion>
                    
                    <MaterialsAccordion title="Notes" icon={materialIcons.notes} hasContent={allMaterials.grouped.Notes.length > 0}>
                        {allMaterials.grouped.Notes.map(group => (
                            <div key={group.subjectName} className="py-2">
                                {allMaterials.grouped.Notes.length > 1 && <h3 className="font-semibold px-1 py-2 text-primary/80">{group.subjectName}</h3>}
                                <div className="divide-y-0">
                                {group.materials.map(m => <MaterialListItem key={m.id} material={m} materialData={links[m.id]} />)}
                                </div>
                            </div>
                        ))}
                    </MaterialsAccordion>

                     <MaterialsAccordion title="Question Banks" icon={materialIcons.question_bank} hasContent={allMaterials.grouped['Question Banks'].length > 0}>
                        {allMaterials.grouped['Question Banks'][0]?.materials.map(m => <MaterialListItem key={m.id} material={m} materialData={links[m.id]} />)}
                    </MaterialsAccordion>
                    
                    <MaterialsAccordion title="Solutions" icon={materialIcons.solution} hasContent={allMaterials.grouped.Solutions.length > 0}>
                         {allMaterials.grouped.Solutions.map(group => (
                            <div key={group.subjectName} className="py-2">
                                {allMaterials.grouped.Solutions.length > 1 && <h3 className="font-semibold px-1 py-2 text-primary/80">{group.subjectName}</h3>}
                                <div className="divide-y-0">
                                    {group.materials.map(m => <MaterialListItem key={m.id} material={m} materialData={links[m.id]} />)}
                                </div>
                            </div>
                        ))}
                    </MaterialsAccordion>
                    
                    {/* Custom Materials */}
                    {allMaterials.custom.map(custom => (
                         <MaterialsAccordion key={custom.title} title={custom.title} icon={custom.icon} hasContent={custom.groups.length > 0}>
                            {custom.groups[0]?.materials.map(m => <MaterialListItem key={m.id} material={m} materialData={links[m.id]} />)}
                        </MaterialsAccordion>
                    ))}

                </Accordion>
            </div>
             <div className="mt-12">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Tags</p>
                <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">#{course.name.replace(/\s/g, '')}</Badge>
                    <Badge variant="outline">#{course.id}</Badge>
                    <Badge variant="outline">#semester{semester.id}</Badge>
                    <Badge variant="outline">#CTEVT</Badge>
                    <Badge variant="outline">#notes</Badge>
                    <Badge variant="outline">#solutions</Badge>
                    <Badge variant="outline">#questionbank</Badge>
                    <Badge variant="outline">#syllabus</Badge>
                </div>
            </div>
        </div>
    </div>
    <ServicesSection />
    <ContactSection />
    <AboutSection />
    </>
  );
}
