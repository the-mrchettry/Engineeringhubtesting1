
'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ContactSection } from "@/components/common/ContactSection";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { AboutSection } from "@/components/common/AboutSection";


const baseLoksewaNavLinks = [
  { href: "/loksewa", label: "Leaderboard" },
  { href: "/loksewa/quizzes", label: "Quiz" },
  { href: "/loksewa/mcqs", label: "MCQ" },
  { href: "/loksewa/old-questions", label: "Old Questions Set" },
];


export default function LoksewaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();

  const isLoksewaHome = pathname === '/loksewa';

  const loksewaNavLinks = user
    ? [...baseLoksewaNavLinks, { href: "/loksewa/profile", label: "Profile" }]
    : [...baseLoksewaNavLinks, { href: "/login", label: "Login" }];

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
                    <BreadcrumbPage className="font-medium">Loksewa</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
        
        <section className="text-center mb-8">
            <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary mb-2">
                Loksewa Preparation
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Specialized resources for Nepal's Loksewa diploma-level engineering exams.
            </p>
        </section>

        <Card className="mb-8">
            <CardContent className="p-2">
                <nav className="flex flex-wrap items-center justify-center gap-2">
                    {loksewaNavLinks.map((link) => {
                         const isActive = pathname === link.href;

                        return (
                            <Button asChild key={link.href} variant={isActive ? "secondary" : "ghost"}>
                                <Link
                                    href={link.href}
                                    className={cn(
                                    "text-sm font-medium transition-colors",
                                    isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
                                    )}
                                >
                                    {link.label}
                                </Link>
                            </Button>
                        );
                    })}
                </nav>
            </CardContent>
        </Card>
        
        {children}
      </div>
      <ContactSection />
      <AboutSection />
    </>
  );
}
