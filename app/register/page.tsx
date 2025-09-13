
'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Copy, Check, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [step, setStep] = useState(1); // 1 for form, 2 for success
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [qualification, setQualification] = useState('');
  const [gender, setGender] = useState('');

  const [generatedQuizId, setGeneratedQuizId] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const { register, login } = useAuth();
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!name || !email || !password || !qualification || !gender) {
        setError("Please fill out all fields.");
        setIsLoading(false);
        return;
    }
    
    const result = register({ name, email, password, qualification, gender });

    if (result.success) {
      setGeneratedQuizId(result.quizId!);
      setStep(2);
    } else {
      setError(result.error!);
    }
    setIsLoading(false);
  };
  
  const copyToClipboardAndLogin = () => {
    if (!generatedQuizId) return;

    navigator.clipboard.writeText(generatedQuizId);
    setIsCopied(true);

    // Now, log in and redirect
    const loggedInUser = login(generatedQuizId, password);
    if (loggedInUser) {
        // Redirect after a short delay to show the "Copied" checkmark
        setTimeout(() => {
            router.push('/loksewa/quizzes');
        }, 1000);
    } else {
        // This case should ideally not happen if registration was successful
        setError("Auto-login failed. Please try logging in manually.");
        setStep(1); // Go back to form with an error
    }
  };


  return (
    <div className="container mx-auto flex min-h-[calc(100vh-var(--header-height)-var(--footer-height))] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
        {step === 1 && (
            <>
                <CardHeader className="text-center">
                    <CardTitle className="font-headline">Get Your Quiz ID</CardTitle>
                    <CardDescription>
                    Fill out the form below to create your unique Quiz ID.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                        {error && (
                            <Alert variant="destructive">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle>Registration Failed</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your.email@example.com"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a strong password"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="qualification">Qualifications</Label>
                            <Select onValueChange={setQualification} value={qualification}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select your highest qualification" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="see">SEE Complete</SelectItem>
                                    <SelectItem value="diploma">Diploma Complete</SelectItem>
                                    <SelectItem value="12">12 Complete</SelectItem>
                                    <SelectItem value="bachelor">Bachelor Complete</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Gender</Label>
                            <RadioGroup onValueChange={setGender} value={gender} className="flex gap-4">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="male" id="male" />
                                    <Label htmlFor="male" className="font-normal">Male</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="female" id="female" />
                                    <Label htmlFor="female" className="font-normal">Female</Label>
                                </div>
                            </RadioGroup>
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Get Quiz ID
                        </Button>
                    </form>
                    <p className="mt-4 text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-primary hover:underline">
                            Login here
                        </Link>
                    </p>
                </CardContent>
            </>
        )}
        {step === 2 && (
            <>
                <CardHeader>
                    <CardTitle className="font-headline text-green-600">Success! Your Quiz ID is Ready.</CardTitle>
                    <CardDescription>
                        Copy your Quiz ID and click the button below to log in.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                    <p className="text-sm text-muted-foreground">Please save your Quiz ID. You will need it to log in later.</p>
                    <div className="relative">
                        <Input
                            readOnly
                            value={generatedQuizId}
                            className="text-center font-mono text-lg h-12 pr-10"
                        />
                         <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9"
                            onClick={() => {
                                navigator.clipboard.writeText(generatedQuizId);
                                setIsCopied(true);
                            }}
                            aria-label="Copy Quiz ID"
                        >
                           {isCopied ? <Check className="h-5 w-5 text-green-600" /> : <Copy className="h-5 w-5" />}
                        </Button>
                    </div>
                     <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Important!</AlertTitle>
                        <AlertDescription>
                            This is your unique ID. Keep it safe!
                        </AlertDescription>
                    </Alert>
                    <Button onClick={copyToClipboardAndLogin} className="w-full" disabled={!isCopied}>
                         <Copy className="mr-2 h-4 w-4" />
                        {isCopied ? 'Proceed to Login...' : 'Copy ID & Login'}
                    </Button>
                </CardContent>
            </>
        )}
        </Card>
    </div>
  );
}
