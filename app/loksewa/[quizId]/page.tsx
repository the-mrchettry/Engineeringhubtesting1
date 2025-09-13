
import { notFound } from "next/navigation";
import { getQuizzes } from "@/app/admin/actions";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { QuizPageClient } from "./components/QuizPageClient";


export default async function QuizPage({ params }: { params: { quizId: string } }) {
  const quizzes = await getQuizzes();
  const quiz = quizzes.find((q) => q.id === params.quizId);

  if (!quiz || quiz.displayStatus !== 'published') {
    notFound();
  }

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
                <Link href="/loksewa">Loksewa</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
             <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/loksewa/quizzes">Quizzes</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium">{quiz.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <QuizPageClient quiz={quiz} />
      </div>
    </>
  );
}
