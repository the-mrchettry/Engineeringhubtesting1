import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

const services = [
  {
    title: "CTEVT Study Materials",
    description: "Find notes, questions, and solutions for all your engineering subjects and semesters."
  },
  {
    title: "Loksewa Exam Quizzes",
    description: "Practice for your Loksewa exams with our MCQs and timed quizzes."
  },
  {
    title: "Smart Study Plans",
    description: "After a quiz, get smart suggestions on what to study next to improve your score."
  },
  {
    title: "Career Help",
    description: "Learn about engineering jobs and career paths in Nepal."
  },
  {
    title: "Student Community",
    description: "Join our forum to ask questions and study with other engineering students."
  },
  {
    title: "Exam News & Updates",
    description: "Get the latest news on exam dates, results, and important announcements."
  }
];

export function ServicesSection() {
    return (
        <section id="services" className="container mx-auto px-4 py-16">
            <div className="text-center mb-12">
                <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-2">
                Our Services
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                We are dedicated to providing the best tools and resources for your engineering career success.
                </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((service, index) => (
                <Card key={index} className="h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                    <CheckCircle className="w-8 h-8 text-primary" />
                    <CardTitle className="font-headline text-xl">{service.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <p className="text-muted-foreground">{service.description}</p>
                    </CardContent>
                </Card>
                ))}
            </div>
      </section>
    )
}
