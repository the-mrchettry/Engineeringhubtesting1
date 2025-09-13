
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Mail, Check, AlertTriangle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { sendQuizIdByEmail } from '@/app/actions';

export default function RecoverQuizIdPage() {
    const { users } = useAuth();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        const result = await sendQuizIdByEmail(email, users);

        if (result.success) {
            setSuccess(true);
        } else {
            setError(result.error || 'An unknown error occurred.');
        }

        setLoading(false);
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <Card className="max-w-md mx-auto">
                {!success ? (
                    <>
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">Recover Your Quiz ID</CardTitle>
                            <CardDescription>Enter your email address to have your Quiz ID sent to you.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleEmailSubmit} className="space-y-4">
                                {error && (
                                     <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{error}</AlertDescription>
                                    </Alert>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="your.email@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2"/>}
                                    {loading ? 'Sending Email...' : 'Send Quiz ID'}
                                </Button>
                            </form>
                             <p className="mt-4 text-center text-sm text-muted-foreground">
                                Remembered your ID?{' '}
                                <Link href="/login" className="font-medium text-primary hover:underline">
                                    Login here
                                </Link>
                            </p>
                        </CardContent>
                    </>
                ) : (
                    <>
                        <CardHeader className="text-center">
                            <CardTitle className="font-headline text-xl text-green-600">Email Sent!</CardTitle>
                            <CardDescription>
                                If an account exists for {email}, an email containing the Quiz ID has been sent. Please check your inbox (and spam folder).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-center">
                             <Button asChild className="w-full">
                                <Link href="/login">
                                    <Check className="mr-2"/> Proceed to Login
                                </Link>
                            </Button>
                        </CardContent>
                    </>
                )}
            </Card>
        </div>
    );
}
