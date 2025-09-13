
'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '@/components/ui/card';

export function AboutSection() {
    const authorPhoto = PlaceHolderImages.find(p => p.id === 'author-photo');

    return (
        <section id="about-author" className="container mx-auto px-4 py-16">
            <div className="text-center mb-8">
                <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">
                    About the Author
                </h2>
            </div>
            <Card className="bg-secondary/30">
                <CardContent className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-8">
                        <div className="space-y-4 md:col-span-2 order-2 md:order-1">
                             <h3 className="font-headline text-3xl font-bold text-primary">Kishan Raut</h3>
                             <p className="text-muted-foreground text-lg">
                                I am a Civil Engineering Diploma graduate from Janakalyan Secondary School, Sanfebagar, Achham, originally from Dodhara Chadani, Kanchanpur. My goal with Engineering Hub is to bridge the gap between academic learning and practical exam preparation, providing accessible, high-quality resources for both CTEVT and Loksewa students across Nepal.
                             </p>
                        </div>
                        <div className="flex justify-center order-1 md:order-2">
                            {authorPhoto && (
                                <div className="relative w-40 h-40">
                                    <Image
                                        src={authorPhoto.imageUrl}
                                        alt={authorPhoto.description}
                                        fill
                                        className="rounded-full object-cover shadow-lg"
                                        data-ai-hint={authorPhoto.imageHint}
                                    />
                                     <div className="absolute inset-0 rounded-full border-[6px] border-primary/40"></div>
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </section>
    )
}
