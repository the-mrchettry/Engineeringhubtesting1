
'use client';

import { notFound, useParams } from "next/navigation";
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ChevronRight, BookOpen, LucideIcon, CircuitBoard, Cog, HardHat, Lightbulb, Zap, Globe, Loader2 } from "lucide-react";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { ServicesSection } from "@/components/common/ServicesSection";
import { ContactSection } from "@/components/common/ContactSection";
import { AboutSection } from "@/components/common/AboutSection";
import type { Course } from "@/lib/types";

const iconMap: { [key: string]: LucideIcon } = {
    Lightbulb,
    HardHat,
    CircuitBoard,
    Zap,
    Cog,
    Globe,
};

export default function CoursePage() {
  const params = useParams<{ course: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
        setIsLoading(true);
        const response = await fetch('/api/ctevt-data');
        const data = await response.json();
        const foundCourse = data.courses.find((c: Course) => c.id === params.course);
        setCourse(foundCourse || null);
        setIsLoading(false);
    };

    fetchCourses();
  }, [params.course]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin h-8 w-8 text-primary"/></div>;
  }

  if (!course) {
    notFound();
  }

  const Icon = typeof course.icon === 'string' ? iconMap[course.icon] : course.icon;

  return (
    <>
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
              <BreadcrumbPage className="font-medium">{course.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="flex items-center gap-4 mb-8">
          {Icon && <Icon className="w-12 h-12 text-primary" />}
          <div>
              <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
              {course.name}
              </h1>
              <p className="text-lg text-muted-foreground">
                  Browse materials by semester.
              </p>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
            {course.semesters.map((semester) => (
              <Link href={`/ctevt/${course.id}/${semester.id}`} key={semester.id} passHref>
                  <div className="flex items-center justify-between p-4 group hover:bg-secondary/50 transition-colors">
                      <div className="flex items-center gap-4">
                          <BookOpen className="w-6 h-6 text-primary"/>
                          <div>
                              <h2 className="font-headline text-xl">Semester {semester.id}</h2>
                              <p className="text-sm text-muted-foreground">
                                  View syllabus, notes, questions, and solutions.
                              </p>
                          </div>
                      </div>
                      <Button variant="ghost" size="icon" className="text-muted-foreground group-hover:text-primary">
                          <ChevronRight />
                      </Button>
                  </div>
              </Link>
            ))}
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
