
'use client';

import Link from "next/link";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, Download, ExternalLink, FileText, Clock, LucideIcon, CircuitBoard, Cog, HardHat, Lightbulb, Zap, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServicesSection } from "@/components/common/ServicesSection";
import { ContactSection } from "@/components/common/ContactSection";
import { getContentData } from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { AboutSection } from "@/components/common/AboutSection";
import type { Course } from "@/lib/types";

// Helper to map string to Lucide icon component
const iconMap: { [key: string]: LucideIcon } = {
    Lightbulb,
    HardHat,
    CircuitBoard,
    Zap,
    Cog,
    Globe,
};

export default function CtevtPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [calendarUrl, setCalendarUrl] = useState<string | undefined>(undefined);
  const [isCalendarComingSoon, setIsCalendarComingSoon] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
        // Fetch dynamic course data
        const courseResponse = await fetch('/api/ctevt-data');
        const courseData = await courseResponse.json();
        setCourses(courseData.courses);

        // Fetch content data
        const content = await getContentData();
        const calendarData = content.importantFiles['academic-calendar'];
        
        if (calendarData) {
            setCalendarUrl(calendarData.url);
            setIsCalendarComingSoon(calendarData.isComingSoon ?? true);
        }

        setIsLoading(false);
    }
    
    loadData();
  }, []);
  
  const isCalendarAvailable = calendarUrl && calendarUrl !== '#' && !isCalendarComingSoon;

  const importantFiles = [
    {
        name: "2082/83 Academic Calendar",
        href: calendarUrl,
        icon: Download,
        isDownload: true,
        isExternal: true,
        isAvailable: isCalendarAvailable,
        isComingSoon: isCalendarComingSoon
    },
    {
        name: "CTEVT Notice Board",
        href: "/ctevt/notice-board",
        icon: FileText,
        isDownload: false,
        isExternal: false,
        isAvailable: true,
        isComingSoon: false,
    },
    {
        name: "CTEVT Check Result",
        href: "/ctevt/check-result",
        icon: FileText,
        isDownload: false,
        isExternal: false,
        isAvailable: true,
        isComingSoon: false,
    },
  ]

  return (
    <>
      <div className="container mx-auto px-4 py-8 md:py-16">
        <section className="mb-16">
            <div className="text-center mb-8">
                <h1 className="font-headline text-3xl font-bold text-primary">
                    Important Files & Links
                </h1>
            </div>
            <Card>
                <CardContent className="p-0">
                    <div className="divide-y">
                    {importantFiles.map((file) => (
                         <Link 
                            href={file.isAvailable ? file.href || '#' : '#'}
                            key={file.name}
                            download={file.isAvailable && file.isDownload}
                            target={file.isAvailable && file.isExternal ? "_blank" : undefined}
                            rel={file.isAvailable && file.isExternal ? "noopener noreferrer" : undefined}
                            passHref
                            className={`flex items-center justify-between p-4 group transition-colors ${!file.isAvailable ? 'pointer-events-none opacity-60' : 'hover:bg-secondary/50'}`}
                            onClick={(e) => {
                                if (!file.isAvailable) e.preventDefault();
                            }}
                        >
                            <div className="flex items-center gap-4">
                                <FileText className="w-6 h-6 text-primary"/>
                                <div>
                                    <h3 className="font-headline text-lg">{file.name}</h3>
                                </div>
                            </div>
                            {file.isComingSoon ? (
                                <Badge variant="outline" className="flex items-center gap-1.5">
                                    <Clock className="w-3 h-3" />
                                    Coming Soon
                                </Badge>
                            ) : !file.isAvailable && !file.isComingSoon ? (
                                 <Badge variant="outline" className="flex items-center gap-1.5">
                                    <Clock className="w-3 h-3" />
                                    Not Available
                                </Badge>
                            ): (
                                <Button variant="ghost" size="icon" className="text-muted-foreground group-hover:text-primary">
                                    {file.isExternal ? <ExternalLink /> : <ChevronRight />}
                                </Button>
                            )}
                        </Link>
                    ))}
                    </div>
                </CardContent>
            </Card>
        </section>
        
        <section className="text-center mb-12">
          <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary mb-2">
            CTEVT COURSE (PROGRAM)
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Find notes, question banks, and solutions for your engineering discipline.
          </p>
        </section>

        <Card className="mb-12">
          <CardContent className="p-0">
            <div className="divide-y">
              {isLoading ? <p className="p-4 text-center">Loading courses...</p> : courses.map((course) => {
                const Icon = iconMap[course.icon];
                return (
                    <Link href={`/ctevt/${course.id}`} key={course.id} passHref>
                    <div className="flex items-center justify-between p-4 group hover:bg-secondary/50 transition-colors">
                        <div className="flex items-center gap-4">
                        {Icon && <Icon className="w-8 h-8 text-primary" />}
                        <div>
                            <h2 className="font-headline text-xl">{course.name}</h2>
                            <p className="text-sm text-muted-foreground">
                            {course.id === 'engineering-all'
                                ? 'Click Here For Notes, Questions, and Solutions for 1 & 2 semesters.'
                                : `Click Here For Notes, Questions, and Solutions for all ${course.semesters.length} semesters.`}
                            </p>
                        </div>
                        </div>
                        <Button variant="ghost" size="icon" className="text-muted-foreground group-hover:text-primary">
                        <ChevronRight />
                        </Button>
                    </div>
                    </Link>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
      <ServicesSection />
      <ContactSection />
      <AboutSection />
    </>
  );
}
