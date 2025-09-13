import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { ServicesSection } from "@/components/common/ServicesSection";
import { ContactSection } from "@/components/common/ContactSection";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AboutSection } from "@/components/common/AboutSection";

export default function CheckResultPage() {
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
              <BreadcrumbPage className="font-medium">Check Result</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="text-center mb-8">
            <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
                Check CTEVT Result
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
                Enter your details below to check your exam results from the official CTEVT portal.
            </p>
        </div>

        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Official CTEVT Result Portal</CardTitle>
                <CardDescription>
                    The official result checking portal is embedded below for your convenience.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <iframe
                    src="https://itms.ctevt.org.np:5580/check_results"
                    className="w-full h-[80vh] border-0 rounded-md"
                    title="CTEVT Result Checker"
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
