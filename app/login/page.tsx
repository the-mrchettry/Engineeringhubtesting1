
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [quizId, setQuizId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { user, login, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If auth is not loading and a user is found, redirect them.
    if (!loading && user) {
      router.push('/loksewa/quizzes');
    }
  }, [user, loading, router]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const loggedInUser = login(quizId, password);
    if (loggedInUser) {
      // The useEffect will handle the redirection once the user state is updated.
      // You could also push here, but letting the effect handle it is cleaner.
      router.push('/loksewa/quizzes');
    } else {
      setError('Invalid Quiz ID or Password. Please try again.');
    }
  };

  // While loading, we can show a blank screen or a loader to prevent a flash of the login page
  if (loading) {
    return null;
  }

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-var(--header-height)-var(--footer-height))] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Loksewa Login</CardTitle>
          <CardDescription>Enter your Quiz ID and password to access the quizzes.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Login Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="quizId">Quiz ID</Label>
              <Input
                id="quizId"
                placeholder="e.g., EH1234"
                value={quizId}
                onChange={(e) => setQuizId(e.target.value.toUpperCase())}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground space-y-2">
            <p>
              Don&apos;t have a Quiz ID?{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">
                Register here
              </Link>
            </p>
             <p className="flex justify-center gap-4">
              <Link href="/forgot-password" className="font-medium text-primary hover:underline">
                Forgot Password?
              </Link>
              <Link href="/recover-quiz-id" className="font-medium text-primary hover:underline">
                Forgot Quiz ID?
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
