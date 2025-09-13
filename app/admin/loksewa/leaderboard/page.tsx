
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Users, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { LeaderboardEntry } from '@/lib/types';
import { getFullLeaderboard, updateFullLeaderboard } from '../../actions';
import { Checkbox } from '@/components/ui/checkbox';

type EditableEntry = Omit<LeaderboardEntry, 'rank'> & { id: string };

export default function LeaderboardAdminPage() {
    const { toast } = useToast();
    const [entries, setEntries] = useState<EditableEntry[]>([]);
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setIsLoading(true);
            const data = await getFullLeaderboard();
            // Add a unique ID to each entry for selection handling
            const editableData = data.map((entry, index) => ({ ...entry, id: `${entry.userId}-${entry.discipline}-${index}` }));
            setEntries(editableData);
            setIsLoading(false);
        };
        fetchLeaderboard();
    }, []);

    const handleInputChange = (id: string, field: 'correct' | 'incorrect' | 'time', value: string | number) => {
        setEntries(currentEntries =>
            currentEntries.map(entry => {
                if (entry.id !== id) return entry;

                const updatedEntry = { ...entry };
                if (field === 'correct' || field === 'incorrect') {
                    const numValue = Number(value) || 0;
                    updatedEntry[field] = numValue;
                    
                    const newCorrect = field === 'correct' ? numValue : updatedEntry.correct;
                    const newIncorrect = field === 'incorrect' ? numValue : updatedEntry.incorrect;
                    updatedEntry.score = parseFloat(((newCorrect * 2) - (newIncorrect * 0.4)).toFixed(2));
                } else if (field === 'time') {
                    updatedEntry[field] = String(value);
                }
                return updatedEntry;
            })
        );
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Strip the temporary 'id' field before saving
            const entriesToSave = entries.map(({ id, ...rest }) => rest);
            await updateFullLeaderboard(entriesToSave);
            toast({
                title: "Success!",
                description: "Leaderboard has been updated. Ranks will be recalculated based on new scores.",
            });
            setSelectedRows(new Set()); // Clear selection after save
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to save leaderboard data.",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleRowSelection = (id: string, checked: boolean | 'indeterminate') => {
        const newSelectedRows = new Set(selectedRows);
        if (checked) {
            newSelectedRows.add(id);
        } else {
            newSelectedRows.delete(id);
        }
        setSelectedRows(newSelectedRows);
    };

    const handleSelectAll = (checked: boolean | 'indeterminate') => {
        if (checked) {
            const allIds = new Set(entries.map(e => e.id));
            setSelectedRows(allIds);
        } else {
            setSelectedRows(new Set());
        }
    };

    const handleDeleteSelected = () => {
        const newEntries = entries.filter(entry => !selectedRows.has(entry.id));
        setEntries(newEntries);
        setSelectedRows(new Set());
        toast({
            title: "Entries Marked for Deletion",
            description: "Click 'Save All Changes' to confirm the deletion.",
            variant: "destructive"
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const numSelected = selectedRows.size;
    const isAllSelected = numSelected > 0 && numSelected === entries.length;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Quiz Leaderboard Management</h1>
                <div className="flex gap-2">
                    {numSelected > 0 && (
                        <Button onClick={handleDeleteSelected} variant="destructive" disabled={isSaving}>
                            <Trash2 className="mr-2" /> Delete ({numSelected})
                        </Button>
                    )}
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
                        {isSaving ? 'Saving...' : 'Save All Changes'}
                    </Button>
                </div>
            </div>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Users/> Student Leaderboard</CardTitle>
                    <CardDescription>
                        Edit Correct/Incorrect answers to automatically recalculate the score. Select rows and click delete to remove entries.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-md overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px] text-center">
                                        <Checkbox
                                            checked={isAllSelected}
                                            onCheckedChange={handleSelectAll}
                                            aria-label="Select all rows"
                                        />
                                    </TableHead>
                                    <TableHead>User ID</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Discipline</TableHead>
                                    <TableHead className="text-right">Score</TableHead>
                                    <TableHead className="w-[120px]">Correct</TableHead>
                                    <TableHead className="w-[120px]">Incorrect</TableHead>
                                    <TableHead className="min-w-[120px]">Time (mm:ss)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {entries.length > 0 ? (
                                    entries.map((entry) => (
                                        <TableRow key={entry.id} data-state={selectedRows.has(entry.id) && "selected"}>
                                            <TableCell className="text-center">
                                                <Checkbox
                                                    checked={selectedRows.has(entry.id)}
                                                    onCheckedChange={(checked) => handleRowSelection(entry.id, checked)}
                                                    aria-label={`Select row for ${entry.name}`}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium whitespace-nowrap">{entry.userId}</TableCell>
                                            <TableCell className="whitespace-nowrap">{entry.name}</TableCell>
                                            <TableCell className="whitespace-nowrap">{entry.discipline}</TableCell>
                                            <TableCell className="text-right font-semibold">
                                                {entry.score.toFixed(2)}
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    value={entry.correct}
                                                    onChange={(e) => handleInputChange(entry.id, 'correct', e.target.value)}
                                                    className="h-8"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    value={entry.incorrect}
                                                    onChange={(e) => handleInputChange(entry.id, 'incorrect', e.target.value)}
                                                     className="h-8"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    value={entry.time}
                                                    onChange={(e) => handleInputChange(entry.id, 'time', e.target.value)}
                                                    placeholder="00:00"
                                                     className="h-8"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-24 text-center">
                                            No leaderboard entries found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
