
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ServicesSection } from "@/components/common/ServicesSection";
import { ContactSection } from "@/components/common/ContactSection";
import { AboutSection } from "@/components/common/AboutSection";

export default function NoticeBoardPage() {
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
              <BreadcrumbPage className="font-medium">Notice Board</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="text-center mb-8">
            <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
                CTEVT Notice Board
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
                Official notices from CTEVT, displayed cleanly on our site.
            </p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Official CTEVT Notices</CardTitle>
                <CardDescription>
                    The latest notices are fetched and displayed below for your convenience.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-2">
                <iframe
                    src="https://itms.ctevt.org.np:5580/notices"
                    className="w-full h-[80vh] border-0"
                    title="CTEVT Notice Board"
                />
            </CardContent>
        </Card>
      </div>
      <ServicesSection />
      <ContactSection />
      <AboutSection />
    </>
  );
}
