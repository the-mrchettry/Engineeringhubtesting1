
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Mail, ShieldCheck, KeyRound, AlertTriangle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { sendPasswordResetCode } from '@/app/actions';
import { useAuth } from '@/context/AuthContext';
import { findUserByEmail } from '@/lib/auth';


export default function ForgotPasswordPage() {
    const { users, updateUser } = useAuth();
    const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: Reset, 4: Success
    const [email, setEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [userInputCode, setUserInputCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Pass the full user list from the AuthContext to the server action.
        const result = await sendPasswordResetCode(email, users);
        
        if (result.success && result.code) {
            setVerificationCode(result.code);
            setStep(2);
        } else if (result.success && !result.code) {
            // This handles the case where the user doesn't exist. We still move to the next step
            // to avoid revealing which emails are registered. The code check will fail.
            setVerificationCode('INVALID_CODE'); // An invalid code that can't be guessed.
            setStep(2);
        }
        else {
            setError(result.error || 'An unknown error occurred sending the code.');
        }

        setLoading(false);
    };

    const handleCodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (userInputCode !== verificationCode) {
             setError('Invalid verification code. Please try again.');
             return;
        }

        setStep(3);
    };
    
    const handlePasswordReset = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        
        const userToUpdate = findUserByEmail(email, users);
        if (userToUpdate) {
            updateUser({ ...userToUpdate, password: newPassword });
        }
        
        console.log(`Password for ${email} has been reset.`);
        setStep(4);
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <Card className="max-w-md mx-auto">
                {step === 1 && (
                    <>
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">Reset Your Password</CardTitle>
                            <CardDescription>Enter your email to get a verification code.</CardDescription>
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
                                    <Input id="email" type="email" placeholder="your.email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2"/>}
                                    {loading ? 'Sending Code...' : 'Send Verification Code'}
                                </Button>
                                <p className="mt-4 text-center text-sm text-muted-foreground">
                                    Remember your password?{' '}
                                    <Link href="/login" className="font-medium text-primary hover:underline">
                                        Login here
                                    </Link>
                                </p>
                            </form>
                        </CardContent>
                    </>
                )}
                {step === 2 && (
                    <>
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">Enter Verification Code</CardTitle>
                            <CardDescription>
                                A code was sent to {email}. Please enter it below.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handleCodeSubmit} className="space-y-4">
                                {error && (
                                     <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{error}</AlertDescription>
                                    </Alert>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="code">Verification Code</Label>
                                    <Input id="code" type="text" placeholder="123456" value={userInputCode} onChange={(e) => setUserInputCode(e.target.value)} required maxLength={6} />
                                </div>
                                <Button type="submit" className="w-full">
                                    <ShieldCheck className="mr-2"/> Verify Code
                                </Button>
                             </form>
                        </CardContent>
                    </>
                )}
                 {step === 3 && (
                    <>
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">Create a New Password</CardTitle>
                            <CardDescription>Enter a new strong password for your account.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handlePasswordReset} className="space-y-4">
                                {error && (
                                     <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{error}</AlertDescription>
                                    </Alert>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">New Password</Label>
                                    <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Enter new password" required />
                                </div>
                                 <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                                    <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm new password" required />
                                </div>
                                <Button type="submit" className="w-full">
                                    <KeyRound className="mr-2"/> Reset Password
                                </Button>
                             </form>
                        </CardContent>
                    </>
                 )}
                 {step === 4 && (
                     <>
                        <CardHeader className="text-center">
                            <CardTitle className="font-headline text-xl text-green-600">Password Reset Successfully!</CardTitle>
                            <CardDescription>You can now log in with your new password.</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center">
                             <Button asChild className="w-full">
                                <Link href="/login">
                                    Proceed to Login
                                </Link>
                            </Button>
                        </CardContent>
                     </>
                 )}
            </Card>
        </div>
    );
}
