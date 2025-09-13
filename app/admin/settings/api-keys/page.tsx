'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, KeyRound, Mail, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSecrets, saveSecrets, type Secrets } from '@/lib/secrets';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

export default function ApiSettingsPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, startSaving] = useTransition();
    const [secrets, setSecrets] = useState<Secrets>({
        resendApiKey: '',
        nodemailer: { emailUser: '', emailPassword: '' }
    });

    const [showResendKey, setShowResendKey] = useState(false);
    const [showNodemailerPass, setShowNodemailerPass] = useState(false);

    useEffect(() => {
        const loadSecrets = async () => {
            setIsLoading(true);
            const currentSecrets = await getSecrets();
            setSecrets(currentSecrets);
            setIsLoading(false);
        };
        loadSecrets();
    }, []);

    const handleInputChange = (part: 'resend' | 'nodemailer', field: string, value: string) => {
        setSecrets(prev => {
            if (part === 'resend') {
                return { ...prev, resendApiKey: value };
            }
            if (part === 'nodemailer') {
                return {
                    ...prev,
                    nodemailer: {
                        ...(prev.nodemailer || {}),
                        [field]: value
                    }
                };
            }
            return prev;
        });
    };

    const handleSave = () => {
        startSaving(async () => {
            const result = await saveSecrets(secrets);
            if (result.success) {
                toast({
                    title: 'Success!',
                    description: 'Your API settings have been saved securely.',
                });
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
                <h1 className="text-2xl font-bold">API & Email Settings</h1>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                    {isSaving ? 'Saving...' : 'Save All Settings'}
                </Button>
            </div>
            
            <p className="text-muted-foreground">
                Manage the credentials for external services used by the application. These keys are stored securely on the server.
            </p>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><KeyRound /> Resend API Key</CardTitle>
                    <CardDescription>
                        Used for sending emails from the "Contact Us" form. Get your key from{' '}
                        <Link href="https://resend.com" target="_blank" className="text-primary hover:underline">resend.com</Link>.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label htmlFor="resend-api-key">Resend API Key</Label>
                        <div className="relative">
                            <Input
                                id="resend-api-key"
                                type={showResendKey ? 'text' : 'password'}
                                placeholder="re_xxxxxxxx_xxxxxxxxxxxxxx"
                                value={secrets.resendApiKey || ''}
                                onChange={(e) => handleInputChange('resend', 'resendApiKey', e.target.value)}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                                onClick={() => setShowResendKey(!showResendKey)}
                            >
                                {showResendKey ? <EyeOff /> : <Eye />}
                                <span className="sr-only">{showResendKey ? 'Hide key' : 'Show key'}</span>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Mail /> Gmail (Nodemailer) Credentials</CardTitle>
                    <CardDescription>
                        Used for sending password reset and quiz ID recovery emails. You must generate a 16-digit 'App Password' from your Google account settings.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Important: Use an App Password</AlertTitle>
                        <AlertDescription>
                            Do not use your regular Gmail password. You must enable 2-Step Verification and create an{' '}
                            <Link href="https://myaccount.google.com/apppasswords" target="_blank" className="font-semibold text-primary hover:underline">App Password</Link>.
                        </AlertDescription>
                    </Alert>
                    <div className="space-y-2">
                        <Label htmlFor="nodemailer-user">Gmail Address</Label>
                        <Input
                            id="nodemailer-user"
                            type="email"
                            placeholder="your.email@gmail.com"
                            value={secrets.nodemailer?.emailUser || ''}
                            onChange={(e) => handleInputChange('nodemailer', 'emailUser', e.target.value)}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="nodemailer-password">Gmail App Password</Label>
                        <div className="relative">
                            <Input
                                id="nodemailer-password"
                                type={showNodemailerPass ? 'text' : 'password'}
                                placeholder="xxxx xxxx xxxx xxxx"
                                value={secrets.nodemailer?.emailPassword || ''}
                                onChange={(e) => handleInputChange('nodemailer', 'emailPassword', e.target.value)}
                            />
                             <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                                onClick={() => setShowNodemailerPass(!showNodemailerPass)}
                            >
                                {showNodemailerPass ? <EyeOff /> : <Eye />}
                                <span className="sr-only">{showNodemailerPass ? 'Hide password' : 'Show password'}</span>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
