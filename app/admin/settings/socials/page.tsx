
'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, Share2, Facebook, Instagram, Twitter, MessageSquare, Link as LinkIcon, Rss } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSocialLinks, saveSocialLinks } from '../actions';
import type { SocialLinks } from '@/lib/types';
import { useImmer } from 'use-immer';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


const defaultSocials: SocialLinks = {
  followUs: { facebook: '', instagram: '', twitter: '', whatsapp: '' },
  followGroup: { facebookPage: '', whatsappGroup: '' },
  floatingButton: { enabled: true, url: '', app: 'facebook' },
};

const appOptions: { value: SocialLinks['floatingButton']['app'], label: string, icon: React.FC<any> }[] = [
    { value: 'facebook', label: 'Facebook', icon: Facebook },
    { value: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
    { value: 'instagram', label: 'Instagram', icon: Instagram },
    { value: 'twitter', label: 'Twitter', icon: Twitter }
];

export default function SocialSettingsPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, startSaving] = useTransition();
    const [socials, setSocials] = useImmer<SocialLinks>(defaultSocials);

    useEffect(() => {
        const loadLinks = async () => {
            setIsLoading(true);
            const currentLinks = await getSocialLinks();
            setSocials(currentLinks);
            setIsLoading(false);
        };
        loadLinks();
    }, [setSocials]);

    const handleInputChange = (part: keyof SocialLinks, field: string, value: string | boolean | SocialLinks['floatingButton']['app']) => {
        setSocials(draft => {
            (draft[part] as any)[field] = value;
        });
    };
    
    const handleSave = () => {
        startSaving(async () => {
            const result = await saveSocialLinks(socials);
            if (result.success) {
                toast({
                    title: 'Success!',
                    description: 'Your social link settings have been saved.',
                });
                 const currentLinks = await getSocialLinks();
                 setSocials(currentLinks);
            } else {
                toast({
                    title: 'Error Saving Settings',
                    description: result.error || 'An unexpected error occurred.',
                    variant: 'destructive',
                });
            }
        });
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
                <h1 className="text-2xl font-bold">Social Links & Integrations</h1>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                    {isSaving ? 'Saving...' : 'Save Social Settings'}
                </Button>
            </div>
            
            <p className="text-muted-foreground">
                Manage the social media and group links that appear in your website's footer, and control the floating action button.
            </p>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Share2 /> "Follow Us" Footer Links</CardTitle>
                    <CardDescription>
                        These links control the social media icons in the footer.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="follow-facebook" className="flex items-center gap-2"><Facebook /> Facebook URL</Label>
                        <Input
                            id="follow-facebook"
                            value={socials.followUs.facebook}
                            onChange={(e) => handleInputChange('followUs', 'facebook', e.target.value)}
                            placeholder="https://facebook.com/your-profile"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="follow-instagram" className="flex items-center gap-2"><Instagram /> Instagram URL</Label>
                        <Input
                            id="follow-instagram"
                            value={socials.followUs.instagram}
                            onChange={(e) => handleInputChange('followUs', 'instagram', e.target.value)}
                            placeholder="https://instagram.com/your-profile"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="follow-twitter" className="flex items-center gap-2"><Twitter /> Twitter/X URL</Label>
                        <Input
                            id="follow-twitter"
                            value={socials.followUs.twitter}
                            onChange={(e) => handleInputChange('followUs', 'twitter', e.target.value)}
                            placeholder="https://twitter.com/your-profile"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="follow-whatsapp" className="flex items-center gap-2"><MessageSquare/> WhatsApp URL</Label>
                        <Input
                            id="follow-whatsapp"
                            value={socials.followUs.whatsapp}
                            onChange={(e) => handleInputChange('followUs', 'whatsapp', e.target.value)}
                            placeholder="https://wa.me/your-number"
                        />
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Rss /> "Follow Group/Page" Links</CardTitle>
                    <CardDescription>
                       These links appear in the footer under the "Follow to our Group, Pages" section.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="group-facebook" className="flex items-center gap-2"><Facebook /> Facebook Page URL</Label>
                        <Input
                            id="group-facebook"
                            value={socials.followGroup.facebookPage}
                            onChange={(e) => handleInputChange('followGroup', 'facebookPage', e.target.value)}
                            placeholder="https://facebook.com/your-page"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="group-whatsapp" className="flex items-center gap-2"><MessageSquare /> WhatsApp Group URL</Label>
                        <Input
                            id="group-whatsapp"
                            value={socials.followGroup.whatsappGroup}
                            onChange={(e) => handleInputChange('followGroup', 'whatsappGroup', e.target.value)}
                            placeholder="https://chat.whatsapp.com/your-group"
                        />
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><LinkIcon /> Floating Button</CardTitle>
                    <CardDescription>
                       Manage the floating action button in the bottom-right corner of the site.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex items-center space-x-2">
                        <Switch
                            id="floating-button-enabled"
                            checked={socials.floatingButton.enabled}
                            onCheckedChange={(checked) => handleInputChange('floatingButton', 'enabled', checked)}
                        />
                        <Label htmlFor="floating-button-enabled" className="text-base font-normal">
                            Show floating button
                        </Label>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="floating-button-app">Button App</Label>
                            <Select
                              value={socials.floatingButton.app}
                              onValueChange={(value: SocialLinks['floatingButton']['app']) => handleInputChange('floatingButton', 'app', value)}
                              disabled={!socials.floatingButton.enabled}
                            >
                                <SelectTrigger id="floating-button-app">
                                    <SelectValue placeholder="Select an app" />
                                </SelectTrigger>
                                <SelectContent>
                                    {appOptions.map(option => (
                                        <SelectItem key={option.value} value={option.value}>
                                            <div className="flex items-center gap-2">
                                                <option.icon className="h-4 w-4" />
                                                <span>{option.label}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="floating-button-url">Button URL</Label>
                            <Input
                                id="floating-button-url"
                                value={socials.floatingButton.url}
                                onChange={(e) => handleInputChange('floatingButton', 'url', e.target.value)}
                                placeholder="Enter the link for the button"
                                disabled={!socials.floatingButton.enabled}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
