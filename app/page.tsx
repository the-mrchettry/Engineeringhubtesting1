
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, FileQuestion } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ServicesSection } from '@/components/common/ServicesSection';
import { ContactSection } from '@/components/common/ContactSection';
import { AboutSection } from '@/components/common/AboutSection';


export default function Home() {
  const ctevthero = PlaceHolderImages.find(p => p.id === 'ctevt-hero');
  const loksewahero = PlaceHolderImages.find(p => p.id === 'loksewa-hero');

  return (
    <>
      <div className="container mx-auto px-4 py-8 md:py-16">
        <section className="text-center mb-16">
          <h1 className="font-headline text-4xl md:text-6xl font-bold text-primary mb-4 animate-fade-in-down">
            Engineering Hub — Learn faster, aim higher
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            We built Engineering Hub to make your Diploma (CTEVT) and Loksewa preparation truly practical. For CTEVT, you can quickly access program‑wise Notes, Old Questions, Question Banks, and Solutions with clean previews and one‑click downloads. For Loksewa, practice exam‑like quizzes (random from your 100), with negative marking and ranked leaderboard. Everything is responsive, fast, and designed for real use on mobile.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="overflow-hidden group hover:shadow-2xl transition-all duration-300">
            <CardHeader>
              <div className="flex items-center gap-4">
                <BookOpen className="w-10 h-10 text-primary" />
                <div>
                  <CardTitle className="font-headline text-2xl md:text-3xl">CTEVT Resources</CardTitle>
                  <CardDescription>All Semesters, All Courses</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {ctevthero && (
                <div className="aspect-video overflow-hidden rounded-lg mb-4 relative">
                  <Image
                    src={ctevthero.imageUrl}
                    alt={ctevthero.description}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    data-ai-hint={ctevthero.imageHint}
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              )}
              <p className="text-muted-foreground mb-4">
                Access a comprehensive library of notes, question banks, and solutions for all engineering courses from semester 1 to 6.
              </p>
              <Button asChild className="w-full md:w-auto">
                <Link href="/ctevt">
                  Click Here To Download <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="overflow-hidden group hover:shadow-2xl transition-all duration-300">
            <CardHeader>
              <div className="flex items-center gap-4">
                <FileQuestion className="w-10 h-10 text-primary" />
                <div>
                  <CardTitle className="font-headline text-2xl md:text-3xl">Loksewa Preparation</CardTitle>
                  <CardDescription>Quizzes & MCQs</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loksewahero && (
                <div className="aspect-video overflow-hidden rounded-lg mb-4 relative">
                  <Image
                    src={loksewahero.imageUrl}
                    alt={loksewahero.description}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    data-ai-hint={loksewahero.imageHint}
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              )}
              <p className="text-muted-foreground mb-4">
                Test your knowledge with our extensive collection of quizzes and MCQ sets tailored for Loksewa engineering exams.
              </p>
              <Button asChild className="w-full md:w-auto">
                <Link href="/loksewa">
                  Click Here For Quiz,MCQSets <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
      <ServicesSection />
      <ContactSection />
      <AboutSection />
    </>
  );
}
