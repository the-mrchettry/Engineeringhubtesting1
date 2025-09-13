
'use client';

import Link from "next/link";
import React, { useState, useTransition, useEffect } from 'react';
import { DraftingCompass, Facebook, Twitter, Instagram, Send, Loader2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeToNewsletter } from "@/app/actions";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import type { SocialLinks } from "@/lib/types";
import { getSocialLinks } from "@/app/admin/settings/actions";

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );

export function Footer() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPending, startTransition] = useTransition();
  const logo = PlaceHolderImages.find(p => p.id === 'logo');
  
  const [socials, setSocials] = useState<SocialLinks | null>(null);

  useEffect(() => {
    getSocialLinks().then(setSocials);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    startTransition(async () => {
        const result = await subscribeToNewsletter({ email });
        if (result.success) {
            setSuccess("Thank you for subscribing!");
            setEmail('');
        } else {
            setError(result.error || "An unexpected error occurred.");
        }
    });
  }


  return (
    <footer className="border-t bg-secondary">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col gap-4">
             <Link href="/" className="flex items-center space-x-2">
                {logo ? (
                    <Image src={logo.imageUrl} alt={logo.description} width={logo.width} height={logo.height} className="h-8 w-auto" />
                ) : (
                    <DraftingCompass className="h-8 w-8 text-primary" />
                )}
                <span className="font-bold text-xl font-headline">
                Engineering Hub
                </span>
            </Link>
            <p className="text-muted-foreground text-sm">
                Your one-stop destination for engineering resources and exam preparation.
            </p>
          </div>
          
          <div>
            <h3 className="font-headline font-semibold mb-4 text-lg">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/ctevt" className="text-sm text-muted-foreground hover:text-primary transition-colors">CTEVT</Link></li>
              <li><Link href="/loksewa" className="text-sm text-muted-foreground hover:text-primary transition-colors">Loksewa</Link></li>
              <li><Link href="/#services" className="text-sm text-muted-foreground hover:text-primary transition-colors">Services</Link></li>
              <li><Link href="/#contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-headline font-semibold mb-4 text-lg">Follow Us</h3>
            <div className="flex space-x-4">
              <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" disabled={!socials?.followUs.facebook}>
                <a href={socials?.followUs.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <Facebook className="h-5 w-5" />
                </a>
              </Button>
              <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" disabled={!socials?.followUs.instagram}>
                <a href={socials?.followUs.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
              </Button>
              <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" disabled={!socials?.followUs.twitter}>
                <a href={socials?.followUs.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <Twitter className="h-5 w-5" />
                </a>
              </Button>
              <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" disabled={!socials?.followUs.whatsapp}>
                <a href={socials?.followUs.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <MessageSquare className="h-5 w-5" />
                </a>
              </Button>
            </div>
             <div className="mt-4">
              <h4 className="font-semibold mb-2 text-md">Follow to our Group, Pages</h4>
              <ul className="space-y-2">
                 <li><a href={socials?.followGroup.facebookPage} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"><Facebook className="h-4 w-4"/> Facebook Page</a></li>
                 <li><a href={socials?.followGroup.whatsappGroup} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"><WhatsAppIcon className="h-4 w-4"/> WhatsApp Group</a></li>
              </ul>
            </div>
          </div>
          
          <div>
            <h3 className="font-headline font-semibold mb-4 text-lg">Newsletter</h3>
            <p className="text-sm text-muted-foreground mb-3">Stay updated with our latest news and resources.</p>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                className="bg-background"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isPending}
              />
              <Button type="submit" size="icon" disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin"/> : <Send className="h-4 w-4" />}
              </Button>
            </form>
            {error && <p className="text-xs text-destructive mt-2">{error}</p>}
            {success && <p className="text-xs text-green-600 mt-2">{success}</p>}
          </div>

        </div>
        <div className="border-t mt-8 pt-6 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Kishan Raut. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
