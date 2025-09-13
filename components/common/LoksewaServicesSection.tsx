
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Trophy, FileText, Download, ListChecks } from 'lucide-react';

const services = [
  {
    title: "Interactive Quiz Platform",
    description: "Test your knowledge with timed quizzes that simulate the real exam environment, complete with negative marking.",
    icon: ListChecks,
  },
  {
    title: "Live Leaderboards",
    description: "Track your performance and see how you rank against other students in your engineering discipline.",
    icon: Trophy,
  },
  {
    title: "MCQ Question Collections",
    description: "Download curated sets of Multiple Choice Questions to strengthen your preparation for specific subjects.",
    icon: Download,
  },
  {
    title: "Old Question Sets",
    description: "Analyze past exam papers to understand question patterns and practice for the real Loksewa exams.",
    icon: FileText,
  }
];

export function LoksewaServicesSection() {
    return (
        <div className="container mx-auto px-4">
            <div className="text-center mb-12">
                <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-2">
                    Loksewa Preparation Services
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    We provide specialized tools and resources to help you excel in your Loksewa exams.
                </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {services.map((service, index) => (
                <Card key={index} className="h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                    <service.icon className="w-8 h-8 text-primary" />
                    <CardTitle className="font-headline text-xl">{service.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <p className="text-muted-foreground">{service.description}</p>
                    </CardContent>
                </Card>
                ))}
            </div>
      </div>
    )
}
