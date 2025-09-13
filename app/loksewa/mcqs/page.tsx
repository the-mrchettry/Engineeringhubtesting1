
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { mcqCollections } from "@/lib/data";
import { Download, FileText, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { getContentData, type ManagedLink } from '@/lib/content';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

export default function McqCollectionsPage() {
  const [links, setLinks] = useState<{[key: string]: ManagedLink}>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
        const data = await getContentData();
        setLinks(data.mcqLinks || {});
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
        <CardTitle>MCQ QN. COLLECTION</CardTitle>
        <CardDescription>Download MCQ collections for various engineering disciplines.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {mcqCollections.map((collection) => (
          <div key={collection.id}>
            <h2 className="font-headline text-2xl text-primary mb-4">{collection.discipline}</h2>
            <div className="border rounded-md divide-y">
              {collection.files.map(file => {
                const linkData = links[file.id];
                const isComingSoon = linkData?.isComingSoon ?? true;
                const url = linkData?.url || '#';
                const isAvailable = url && url !== '#' && !isComingSoon;

                return (
                  <div key={file.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 group hover:bg-secondary/50">
                      <div className="flex items-center gap-4">
                          <FileText className="w-6 h-6 text-muted-foreground flex-shrink-0"/>
                          <div>
                              <h3 className="font-semibold text-lg">{file.name}</h3>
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
