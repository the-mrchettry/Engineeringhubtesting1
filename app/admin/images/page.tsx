
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, ImageIcon, Ruler } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import type { ImagePlaceholder } from '@/lib/types';
import { updateImagePlaceholders, getImagePlaceholders } from '../actions';
import { cn } from '@/lib/utils';

export default function ImageManagementPage() {
    const { toast } = useToast();
    const [images, setImages] = useState<ImagePlaceholder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchImages = async () => {
            setIsLoading(true);
            const imageData = await getImagePlaceholders();
            setImages(imageData);
            setIsLoading(false);
        };
        fetchImages();
    }, []);

    const handleInputChange = (index: number, field: keyof ImagePlaceholder, value: string | number) => {
        const newImages = [...images];
        const image = newImages[index];
        (image as any)[field] = value;
        setImages(newImages);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateImagePlaceholders(images);
            toast({
                title: "Success!",
                description: "Image placeholders have been updated.",
            });
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to save image data.",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Image Management</h1>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                    {isSaving ? 'Saving...' : 'Save All Changes'}
                </Button>
            </div>

            <p className="text-muted-foreground">
                Update the placeholder images used throughout the website. You can change the image URL, description, and the AI hint for generating new images.
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {images.map((image, index) => {
                    const isCircular = image.id === 'author-photo';
                    return (
                        <Card key={image.id}>
                            <CardHeader>
                                <CardTitle className="capitalize">{image.id.replace(/-/g, ' ')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className={cn(
                                    "overflow-hidden border bg-secondary flex items-center justify-center text-muted-foreground relative mx-auto",
                                    isCircular ? "w-40 h-40 rounded-full" : "w-full aspect-video rounded-md"
                                )}>
                                    {image.imageUrl ? (
                                        <Image
                                            key={image.imageUrl}
                                            src={image.imageUrl}
                                            alt={image.description}
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                    ) : (
                                        <ImageIcon className="w-16 h-16" />
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`imageUrl-${index}`}>Image URL</Label>
                                    <Input
                                        id={`imageUrl-${index}`}
                                        value={image.imageUrl}
                                        onChange={(e) => handleInputChange(index, 'imageUrl', e.target.value)}
                                        placeholder="https://i.ibb.co/..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`description-${index}`}>Description / Heading</Label>
                                    <Textarea
                                        id={`description-${index}`}
                                        value={image.description}
                                        onChange={(e) => handleInputChange(index, 'description', e.target.value)}
                                        placeholder="A student studying engineering diagrams."
                                        rows={2}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor={`imageHint-${index}`}>AI Hint (max 2 words)</Label>
                                    <Input
                                        id={`imageHint-${index}`}
                                        value={image.imageHint}
                                        onChange={(e) => handleInputChange(index, 'imageHint', e.target.value)}
                                        placeholder="engineering student"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
