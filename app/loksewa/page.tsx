
import { Suspense } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trophy, Clock, CheckCircle, XCircle } from 'lucide-react';
import { getLeaderboardAction } from './actions';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { courses } from '@/lib/data';
import { Button } from '@/components/ui/button';

async function LeaderboardTable({ discipline }: { discipline: string }) {
    const leaderboardData = await getLeaderboardAction(discipline);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Top Performers: {discipline}</CardTitle>
                <CardDescription>
                    See how you rank against other students. Scores are updated in real-time.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px] text-center">Rank</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead className="text-right">Score</TableHead>
                            <TableHead className="text-right">Correct</TableHead>
                            <TableHead className="text-right">Incorrect</TableHead>
                            <TableHead className="text-right">Time (mm:ss)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {leaderboardData.length > 0 ? (
                            leaderboardData.map((entry) => (
                                <TableRow key={entry.userId + entry.score + entry.time}>
                                    <TableCell className="text-center">
                                        <div className="flex justify-center">
                                            {entry.rank <= 3 ? (
                                                <Badge 
                                                    variant="default" 
                                                    className={`w-8 h-8 flex items-center justify-center rounded-full text-base ${
                                                        entry.rank === 1 ? 'bg-yellow-400 hover:bg-yellow-400/90 text-yellow-900' : 
                                                        entry.rank === 2 ? 'bg-gray-400 hover:bg-gray-400/90 text-gray-900' : 
                                                        'bg-orange-600 hover:bg-orange-600/90 text-orange-100'
                                                    }`}
                                                >
                                                    <Trophy className="w-4 h-4" />
                                                </Badge>
                                            ) : (
                                                <span className="font-bold">{entry.rank}</span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">{entry.name}</TableCell>
                                    <TableCell className="text-right font-bold text-primary">{entry.score.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2 text-green-500">
                                            <CheckCircle className="w-4 h-4"/>
                                            {entry.correct}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2 text-red-500">
                                            <XCircle className="w-4 h-4"/>
                                            {entry.incorrect}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right text-muted-foreground">
                                        <div className="flex items-center justify-end gap-2">
                                            <Clock className="w-4 h-4"/>
                                            {entry.time}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    No scores recorded for this discipline yet. Be the first!
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function LeaderboardSkeleton() {
    return (
         <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </CardContent>
        </Card>
    )
}

function DisciplineFilter({ selectedDiscipline }: { selectedDiscipline?: string }) {
    const disciplineCourses = courses.filter(c => c.id !== 'engineering-all');

    return (
        <Card className="mb-8">
            <CardHeader>
                <CardTitle>Choose the Course to your results</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                    {disciplineCourses.map((course) => {
                        const disciplineName = course.name.replace(' Engineering', '');
                        const isActive = selectedDiscipline === disciplineName;
                        return (
                             <Button asChild key={course.id} variant={isActive ? "secondary" : "outline"} size="sm">
                                <Link href={`/loksewa?discipline=${disciplineName}`}>
                                    {course.name}
                                </Link>
                            </Button>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}


export default function LeaderboardPage({ searchParams }: { searchParams: { discipline: string } }) {
    const firstDisciplineName = courses.find(c => c.id !== 'engineering-all')?.name.replace(' Engineering', '') || '';
    const discipline = searchParams?.discipline || firstDisciplineName;
    
    return (
        <div className="space-y-6">
            <DisciplineFilter selectedDiscipline={discipline} />
            {discipline && (
                <Suspense fallback={<LeaderboardSkeleton />} key={discipline}>
                    <LeaderboardTable discipline={discipline} />
                </Suspense>
            )}
        </div>
    );
}
