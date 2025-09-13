
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DraftingCompass, Menu, Search, User as UserIcon, LogOut, ChevronDown, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { ModeToggle } from "./mode-toggle";
import React, { useEffect } from "react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../ui/dialog";
import { courses } from "@/lib/data";
import { getQuizzesAction } from "@/app/loksewa/actions";
import type { Quiz } from "@/lib/types";
import { ScrollArea } from "../ui/scroll-area";
import { useAuth } from "@/context/AuthContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/ctevt", label: "CTEVT" },
  { href: "/loksewa", label: "Loksewa" },
  { href: "/#services", label: "Services" },
  { href: "/#contact", label: "Contact" },
];


function SearchDialog({ onOpenChange, children }: { onOpenChange?: (open: boolean) => void; children: React.ReactNode }) {
  const [search, setSearch] = React.useState("");
  const [quizzes, setQuizzes] = React.useState<Quiz[]>([]);
  const [isOpen, setIsOpen] = React.useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
        getQuizzesAction().then(setQuizzes);
    }
  }, [isOpen]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (onOpenChange) {
      onOpenChange(open);
    }
    if (!open) {
      setSearch("");
    }
  };
  
  const handleLinkClick = () => {
    handleOpenChange(false);
  }

  const filteredCourses = search
    ? courses.filter((course) =>
        course.name.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  const filteredQuizzes = search
    ? quizzes.filter((quiz) =>
        quiz.title.toLowerCase().includes(search.toLowerCase()) && quiz.displayStatus === 'published'
      )
    : [];
    

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px] p-0">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <div className="flex items-center p-4 border-b">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search courses and quizzes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 border-none focus-visible:ring-0 shadow-none p-0"
          />
        </div>
        <ScrollArea className="max-h-[50vh] p-2">
            {(filteredCourses.length > 0 || filteredQuizzes.length > 0) ? (
                 <div className="space-y-1">
                    {filteredCourses.length > 0 && (
                        <>
                            <p className="px-2 text-xs font-semibold text-muted-foreground">Courses</p>
                            {filteredCourses.map(course => (
                                <Link href={`/ctevt/${course.id}`} key={course.id} passHref>
                                    <div onClick={handleLinkClick} className="block p-2 text-sm rounded-md hover:bg-secondary cursor-pointer">
                                        {course.name}
                                    </div>
                                </Link>
                            ))}
                        </>
                    )}
                    {filteredQuizzes.length > 0 && (
                        <>
                             <p className="px-2 text-xs font-semibold text-muted-foreground mt-2">Quizzes</p>
                            {filteredQuizzes.map(quiz => (
                                <Link href={`/loksewa/${quiz.id}`} key={quiz.id} passHref>
                                     <div onClick={handleLinkClick} className="block p-2 text-sm rounded-md hover:bg-secondary cursor-pointer">
                                        {quiz.title}
                                    </div>
                                </Link>
                            ))}
                        </>
                    )}
                 </div>
            ) : (
                search.length > 1 && <p className="text-center text-sm text-muted-foreground py-8">No results found.</p>
            )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export function UserNav() {
    const { user, logout } = useAuth();
    const router = useRouter();

    if (!user) {
        return null;
    }

    const userFirstName = user.fullName.split(' ')[0];
    const userInitial = user.fullName.charAt(0).toUpperCase();

    const handleLogout = () => {
        logout();
        // Redirect based on role
        if (user.role === 'admin') {
            router.push('/admin/login');
        } else {
            router.push('/loksewa'); 
        }
    };

    const isAdmin = user.role === 'admin';

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-12 flex items-center justify-center p-1 gap-2">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatarUrl} alt={user.fullName} />
                        <AvatarFallback>{userInitial}</AvatarFallback>
                    </Avatar>
                    <div className="hidden md:flex flex-col items-start">
                        <span className="text-xs font-medium">Welcome, {userFirstName}</span>
                         {!isAdmin && <span className="text-xs text-muted-foreground -mt-1">{user.quizId}</span>}
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block"/>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.fullName}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    {isAdmin ? (
                        <DropdownMenuItem asChild>
                            <Link href="/admin">
                                <LayoutDashboard className="mr-2 h-4 w-4" />
                                <span>Dashboard</span>
                            </Link>
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem asChild>
                            <Link href="/loksewa/profile">
                                <UserIcon className="mr-2 h-4 w-4" />
                                <span>Profile</span>
                            </Link>
                        </DropdownMenuItem>
                    )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                 <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export function Header() {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const { user, logout } = useAuth();
  
  const closeSheet = () => setIsSheetOpen(false);

  // Determine if the user is an admin to hide the nav on the main site
  const isUserAdmin = user?.role === 'admin';
  const logo = PlaceHolderImages.find(p => p.id === 'logo');

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-auto flex items-center md:mr-6">
           <Link href="/" className="flex items-center space-x-2">
            {logo ? (
                <Image src={logo.imageUrl} alt={logo.description} width={logo.width} height={logo.height} className="h-8 w-auto" />
            ) : (
                <DraftingCompass className="h-6 w-6 text-primary" />
            )}
            <span className="font-bold font-headline">
              Engineering Hub
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex flex-1 items-center justify-center space-x-6">
            {navLinks.map((link) => {
                const isActive =
                    (link.href === "/" && pathname === link.href) ||
                    (link.href !== "/" && pathname.startsWith(link.href) && !link.href.includes("#"));

                return (
                <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive ? "text-primary" : "text-muted-foreground"
                    )}
                >
                    {link.label}
                </Link>
                );
            })}
        </nav>
        <div className="flex items-center justify-end space-x-2">
            <SearchDialog onOpenChange={() => {}}>
                <Button variant="ghost" size="icon" className="text-muted-foreground">
                    <Search className="h-5 w-5" />
                    <span className="sr-only">Search</span>
                </Button>
            </SearchDialog>
            <ModeToggle />
            {user && !isUserAdmin ? (
                <UserNav />
            ) : !user ? (
                <Button asChild variant="outline" className="hidden md:flex">
                    <Link href="/login">
                        <UserIcon className="mr-2"/> Login / Register
                    </Link>
                </Button>
            ) : null}

            <div className="flex items-center md:hidden">
                <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                    <SheetTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground"
                    >
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle Menu</span>
                    </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-full max-w-sm">
                        <SheetHeader className="mb-6">
                            <SheetTitle className="sr-only">Main Menu</SheetTitle>
                             <Link href="/" onClick={closeSheet} className="mr-6 flex items-center space-x-2">
                                {logo ? (
                                    <Image src={logo.imageUrl} alt={logo.description} width={logo.width} height={logo.height} className="h-8 w-auto" />
                                ) : (
                                    <DraftingCompass className="h-6 w-6 text-primary" />
                                )}
                                <span className="font-bold font-headline whitespace-nowrap">Engineering Hub</span>
                            </Link>
                        </SheetHeader>
                        <div className="flex flex-col space-y-4">
                            {navLinks.map((link) => {
                                const isActive =
                                (link.href === "/" && pathname === link.href) ||
                                (link.href !== "/" && pathname.startsWith(link.href) && !link.href.includes("#"));
                                return (
                                <Link
                                key={link.href}
                                href={link.href}
                                onClick={closeSheet}
                                className={cn(
                                    "text-lg font-medium transition-colors hover:text-primary",
                                    isActive ? "text-primary" : "text-muted-foreground"
                                )}
                                >
                                {link.label}
                                </Link>
                                )
                            })}
                            <div className="border-t pt-4">
                                {user && !isUserAdmin ? (
                                    <div className="flex flex-col gap-2">
                                        <Link href={user.role === 'admin' ? '/admin' : '/loksewa/profile'} onClick={closeSheet} className="text-lg font-medium text-muted-foreground hover:text-primary">
                                            {'Profile'}
                                        </Link>
                                        <span className="text-lg font-medium text-muted-foreground cursor-pointer hover:text-primary" onClick={() => { logout(); closeSheet(); }}>Logout</span>
                                    </div>
                                ) : !user ? (
                                    <Link href="/login" onClick={closeSheet} className="text-lg font-medium text-muted-foreground hover:text-primary">Login / Register</Link>
                                ) : null}
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
      </div>
    </header>
  );
}
