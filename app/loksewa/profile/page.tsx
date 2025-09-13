
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Edit, Eye, EyeOff, KeyRound, LogOut, Mail, User, Save, ShieldQuestion, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import type { User as UserType, LeaderboardEntry } from '@/lib/types';
import { getLeaderboardAction } from '../actions';

export default function ProfilePage() {
    const { user, logout, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [showQuizId, setShowQuizId] = React.useState(false);
    const [showQuizIdInDetails, setShowQuizIdInDetails] = React.useState(false);
    const [isEditingAccount, setIsEditingAccount] = useState(false);
    
    // State for editable fields
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [address, setAddress] = useState(user?.address || '');
    const [gender, setGender] = useState(user?.gender || '');
    const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');

    const [bestRankEntry, setBestRankEntry] = useState<LeaderboardEntry | null>(null);
    const [rankLoading, setRankLoading] = useState(true);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!user) {
            router.push('/login');
        } else {
            setFullName(user.fullName);
            setAddress(user.address || '');
            setGender(user.gender);
            setAvatarUrl(user.avatarUrl || '');
            
            getLeaderboardAction('All').then(leaderboard => {
                const userEntries = leaderboard.filter(entry => entry.userId === user.quizId);
                if (userEntries.length > 0) {
                    const bestEntry = userEntries.reduce((prev, current) => (prev.rank < current.rank ? prev : current));
                    setBestRankEntry(bestEntry);
                }
                setRankLoading(false);
            });
        }
    }, [user, router]);
    
    if (!user) {
        return null;
    }

    const userInitial = user.fullName.charAt(0).toUpperCase();
    const userFirstName = user.fullName.split(' ')[0];

    const handleLogout = () => {
        logout();
        router.push('/loksewa');
    };

    const handleAccountSave = () => {
        if (!user) return;
        
        const updatedUser: UserType = {
            ...user,
            fullName,
            address,
            gender,
            avatarUrl,
        };

        updateUser(updatedUser);
        setIsEditingAccount(false);
        toast({
            title: "Success!",
            description: "Your account details have been updated."
        });
    };

    const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const newAvatarUrl = reader.result as string;
                setAvatarUrl(newAvatarUrl);
                updateUser({ ...user, avatarUrl: newAvatarUrl });
            };
            reader.readAsDataURL(file);
        }
    };

    const getRankSuffix = (rank: number) => {
        if (rank % 100 >= 11 && rank % 100 <= 13) return 'th';
        switch (rank % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    };

    return (
        <>
        <Card className="max-w-2xl mx-auto border-0 md:border md:shadow-lg">
            <CardContent className="p-4 md:p-6">
                <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                        <Avatar className="w-24 h-24 text-4xl">
                            <AvatarImage src={avatarUrl} alt={user.fullName} />
                            <AvatarFallback>{userInitial}</AvatarFallback>
                        </Avatar>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handlePhotoChange}
                            className="hidden"
                            accept="image/*"
                        />
                        <Button variant="outline" size="icon" className="absolute bottom-0 right-0 rounded-full h-8 w-8" onClick={() => fileInputRef.current?.click()}>
                            <Edit className="w-4 h-4"/>
                            <span className="sr-only">Change Photo</span>
                        </Button>
                    </div>
                    <h2 className="text-2xl font-bold">Welcome, {userFirstName}!</h2>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <span>{showQuizId ? user.quizId : '******'}</span>
                        <Button variant="ghost" size="icon" className="h-auto w-auto p-1" onClick={() => setShowQuizId(!showQuizId)}>
                            {showQuizId ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="account" className="mt-6">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="account">Account</TabsTrigger>
                        <TabsTrigger value="quiz">Quiz</TabsTrigger>
                        <TabsTrigger value="password">Password</TabsTrigger>
                    </TabsList>
                    <TabsContent value="account" className="mt-4">
                       <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Account Details</CardTitle>
                                <Button variant="ghost" size="icon" onClick={() => setIsEditingAccount(!isEditingAccount)}>
                                    <Edit className="w-4 h-4" />
                                    <span className="sr-only">Edit Details</span>
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-3 items-center">
                                    <Label>Full Name</Label>
                                    {isEditingAccount ? (
                                        <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="col-span-2" />
                                    ) : (
                                        <p className="col-span-2 text-muted-foreground">{fullName}</p>
                                    )}
                                </div>
                                <div className="grid grid-cols-3 items-center">
                                    <Label>Email</Label>
                                    <p className="col-span-2 text-muted-foreground">{user.email}</p>
                                </div>
                                <div className="grid grid-cols-3 items-center">
                                    <Label>Gender</Label>
                                    {isEditingAccount ? (
                                        <RadioGroup onValueChange={setGender} value={gender} className="flex gap-4 col-span-2">
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="male" id="male" />
                                                <Label htmlFor="male" className="font-normal">Male</Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="female" id="female" />
                                                <Label htmlFor="female" className="font-normal">Female</Label>
                                            </div>
                                        </RadioGroup>
                                    ) : (
                                        <p className="col-span-2 text-muted-foreground capitalize">{gender}</p>
                                    )}
                                </div>
                                 <div className="grid grid-cols-3 items-center">
                                    <Label>Address</Label>
                                     {isEditingAccount ? (
                                        <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Your address" className="col-span-2" />
                                    ) : (
                                        <p className="col-span-2 text-muted-foreground">{address || "Not set"}</p>
                                    )}
                                </div>
                                {isEditingAccount && (
                                    <Button onClick={handleAccountSave} className="w-full">
                                        <Save className="mr-2"/> Save Changes
                                    </Button>
                                )}
                            </CardContent>
                       </Card>
                    </TabsContent>
                    <TabsContent value="quiz" className="mt-4">
                         <Card>
                            <CardHeader>
                                <CardTitle>Quiz Details</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-3 items-center">
                                    <Label>Quiz ID</Label>
                                    <div className="col-span-2 flex items-center gap-2">
                                        <p className="text-muted-foreground">{showQuizIdInDetails ? user.quizId : '******'}</p>
                                         <Button variant="ghost" size="icon" className="h-auto w-auto p-1" onClick={() => setShowQuizIdInDetails(!showQuizIdInDetails)}>
                                            {showQuizIdInDetails ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                                        </Button>
                                    </div>
                                </div>
                                 <div className="grid grid-cols-3 items-center">
                                    <Label>Recent Rank</Label>
                                     <div className="col-span-2 text-muted-foreground">
                                        {rankLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : bestRankEntry ? (
                                            <p>You are the {bestRankEntry.rank}<sup>{getRankSuffix(bestRankEntry.rank)}</sup> ({bestRankEntry.score} score) on {bestRankEntry.discipline}</p>
                                        ) : (
                                            <p className="text-xs">Not yet ranked. Please complete a quiz first.</p>
                                        )}
                                    </div>
                                </div>
                                 <Button asChild variant="outline" className="w-full justify-start">
                                    <Link href="/recover-quiz-id">
                                        <ShieldQuestion className="mr-2"/> Recover Quiz ID
                                    </Link>
                                </Button>
                            </CardContent>
                         </Card>
                    </TabsContent>
                    <TabsContent value="password" className="mt-4">
                         <Card>
                            <CardHeader>
                                <CardTitle>Password Management</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Button asChild variant="outline" className="w-full justify-start">
                                    <Link href="/forgot-password">
                                        <Mail className="mr-2"/> Forgot Password via Email
                                    </Link>
                                </Button>
                                <div className="space-y-4 pt-4 border-t">
                                    <p className="font-medium">Change Password</p>
                                    <div className="space-y-2">
                                        <Label>Current Password</Label>
                                        <Input type="password" placeholder="Input your current password"/>
                                    </div>
                                     <div className="space-y-2">
                                        <Label>New Password</Label>
                                        <Input type="password" placeholder="Enter a new password"/>
                                    </div>
                                     <div className="space-y-2">
                                        <Label>Confirm New Password</Label>
                                        <Input type="password" placeholder="Confirm the new password"/>
                                    </div>
                                    <Button className="w-full">
                                        <KeyRound className="mr-2"/> Change Password
                                    </Button>
                                </div>
                            </CardContent>
                         </Card>
                    </TabsContent>
                </Tabs>
                <div className="mt-6 flex justify-center">
                     <Button variant="destructive" onClick={handleLogout}>
                        <LogOut className="mr-2" /> Logout
                    </Button>
                </div>
            </CardContent>
        </Card>
        </>
    );
}
