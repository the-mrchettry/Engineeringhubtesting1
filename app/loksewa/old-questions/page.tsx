
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { oldQuestionSets } from "@/lib/data";
import { Download, FileText, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getContentData, type ManagedLink } from '@/lib/content';

const groupedQuestions = oldQuestionSets.reduce((acc, q) => {
    (acc[q.discipline] = acc[q.discipline] || []).push(q);
    return acc;
}, {} as Record<string, typeof oldQuestionSets>);


export default function OldQuestionsPage() {
  const [links, setLinks] = useState<{[key: string]: ManagedLink}>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
        const data = await getContentData();
        setLinks(data.oldQuestionLinks || {});
        setIsLoading(false);
    }
    loadData();
  }, []);

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Old Questions Set</CardTitle>
        <CardDescription>Past exam papers for analysis and practice. Download by year and discipline.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {Object.entries(groupedQuestions).map(([discipline, questions]) => (
          <div key={discipline}>
            <h2 className="font-headline text-2xl text-primary mb-4">{discipline}</h2>
            <div className="border rounded-md divide-y">
              {questions.sort((a,b) => b.year - a.year).map(qSet => {
                const linkData = links[qSet.id];
                const isComingSoon = linkData?.isComingSoon ?? true;
                const url = linkData?.url || '#';
                const isAvailable = url && url !== '#' && !isComingSoon;

                return (
                  <div key={qSet.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 group hover:bg-secondary/50">
                      <div className="flex items-center gap-4">
                          <FileText className="w-6 h-6 text-muted-foreground flex-shrink-0"/>
                          <div>
                              <h3 className="font-semibold text-lg">{discipline} Exam Paper</h3>
                              <Badge variant="outline">{qSet.year}</Badge>
                          </div>
                      </div>
                      {isAvailable ? (
                        <Button asChild className="w-full sm:w-auto flex-shrink-0">
                            <a href={url} download target="_blank" rel="noopener noreferrer">
                                <Download className="mr-2"/> Download PDF
                            </a>
                        </Button>
                      ) : (
                         <Badge variant="outline" className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3" />
                          Coming Soon
                        </Badge>
                      )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
