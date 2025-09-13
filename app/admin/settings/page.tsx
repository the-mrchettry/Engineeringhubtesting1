'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { KeyRound, Mail, Search, User, AlertTriangle, Save } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { findUserByEmail } from '@/lib/auth';
import type { User as UserType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
    const { user: adminUser, users: allUsers, updateUser } = useAuth();
    const { toast } = useToast();
    
    // State for profile change form
    const [fullName, setFullName] = useState(adminUser?.fullName || '');
    const [email, setEmail] = useState(adminUser?.email || '');
    const [profileError, setProfileError] = useState('');
    
    // State for password change form
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    // State for user lookup
    const [searchEmail, setSearchEmail] = useState('');
    const [foundUser, setFoundUser] = useState<UserType | null>(null);
    const [searchError, setSearchError] = useState('');

     const handleProfileChange = (e: React.FormEvent) => {
        e.preventDefault();
        setProfileError('');
        if (!adminUser) {
            setProfileError('No admin user found.');
            return;
        }
        if (!fullName.trim() || !email.trim()) {
            setProfileError('Full Name and Email cannot be empty.');
            return;
        }

        const updatedAdmin: UserType = {
            ...adminUser,
            fullName: fullName,
            email: email,
        };
        
        updateUser(updatedAdmin);
        toast({
            title: "Success!",
            description: "Your profile has been updated.",
        });
    };

    const handlePasswordChange = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (newPassword !== confirmPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            setPasswordError('New password must be at least 6 characters long.');
            return;
        }
        
        if (adminUser) {
             const updatedAdmin: UserType = {
                ...adminUser,
                password: newPassword,
            };
            updateUser(updatedAdmin);
            setPasswordSuccess('Your password has been changed successfully.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
    };

    const handleUserSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchError('');
        setFoundUser(null);
        
        // Pass the full user list from the context to the search function
        const user = findUserByEmail(searchEmail, allUsers);

        if (user) {
            setFoundUser(user);
        } else {
            setSearchError('No user found with that email address.');
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold">General Settings</h1>
            <Tabs defaultValue="profile" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="profile">My Profile</TabsTrigger>
                    <TabsTrigger value="password">Password</TabsTrigger>
                    <TabsTrigger value="user-management">User Management</TabsTrigger>
                </TabsList>
                 <TabsContent value="profile">
                    <Card>
                        <CardHeader>
                            <CardTitle>Manage Your Profile</CardTitle>
                            <CardDescription>Update your personal details here.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handleProfileChange} className="space-y-6">
                                {profileError && (
                                    <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{profileError}</AlertDescription>
                                    </Alert>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="fullName">Full Name</Label>
                                    <Input id="fullName" value={fullName} onChange={e => setFullName(e.target.value)} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                                </div>
                                <Button type="submit" className="w-full">
                                    <Save className="mr-2"/> Save Changes
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="user-management">
                    <Card>
                        <CardHeader>
                            <CardTitle>Find and Manage Users</CardTitle>
                            <CardDescription>
                                Look up a user by their email address to manage their account.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleUserSearch} className="flex gap-2 mb-6">
                                <Input 
                                    type="email" 
                                    placeholder="user@example.com" 
                                    value={searchEmail}
                                    onChange={e => setSearchEmail(e.target.value)}
                                    required
                                />
                                <Button type="submit">
                                    <Search className="mr-2"/> Search
                                </Button>
                            </form>
                            
                            {searchError && (
                                <Alert variant="destructive">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Search Failed</AlertTitle>
                                    <AlertDescription>{searchError}</AlertDescription>
                                </Alert>
                            )}

                            {foundUser && (
                                <Card className="mt-4 bg-secondary/50">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <User /> {foundUser.fullName}
                                        </CardTitle>
                                        <CardDescription>{foundUser.email}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <p><strong>Quiz ID:</strong> {foundUser.quizId}</p>
                                        <p><strong>Role:</strong> {foundUser.role}</p>
                                        <Button asChild variant="outline">
                                            <Link href={`/forgot-password?email=${foundUser.email}`}>
                                                Send Password Reset
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="password">
                    <Card>
                        <CardHeader>
                            <CardTitle>Change Your Password</CardTitle>
                            <CardDescription>
                                Update your admin account password here.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handlePasswordChange} className="space-y-6">
                                {passwordError && (
                                    <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{passwordError}</AlertDescription>
                                    </Alert>
                                )}
                                 {passwordSuccess && (
                                    <Alert>
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Success</AlertTitle>
                                        <AlertDescription>{passwordSuccess}</AlertDescription>
                                    </Alert>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="current-password">Current Password</Label>
                                    <Input id="current-password" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">New Password</Label>
                                    <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                                    <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                                </div>
                                <Button type="submit" className="w-full">
                                    <KeyRound className="mr-2"/> Change Password
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
