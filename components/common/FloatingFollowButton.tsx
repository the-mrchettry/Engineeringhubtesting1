
'use client';

import Link from 'next/link';
import { Facebook, Instagram, Twitter, MessageSquare, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import type { SocialLinks } from '@/lib/types';
import { getSocialLinks } from '@/app/admin/settings/actions';

const iconMap: { [key in SocialLinks['floatingButton']['app']]: LucideIcon } = {
  facebook: Facebook,
  whatsapp: MessageSquare,
  instagram: Instagram,
  twitter: Twitter,
};

const textMap: { [key in SocialLinks['floatingButton']['app']]: string } = {
  facebook: "Follow our Facebook page",
  whatsapp: "Chat on WhatsApp",
  instagram: "Follow us on Instagram",
  twitter: "Follow us on Twitter/X",
};

const colorMap: { [key in SocialLinks['floatingButton']['app']]: string } = {
  facebook: 'bg-blue-600 hover:bg-blue-700',
  whatsapp: 'bg-green-500 hover:bg-green-600',
  instagram: 'bg-pink-600 hover:bg-pink-700',
  twitter: 'bg-sky-500 hover:bg-sky-600',
};


export function FloatingFollowButton() {
  const [socials, setSocials] = useState<SocialLinks | null>(null);

  useEffect(() => {
    getSocialLinks().then(setSocials);
  }, []);

  if (!socials || !socials.floatingButton.enabled || !socials.floatingButton.url) {
    return null;
  }

  const selectedApp = socials.floatingButton.app;
  const Icon = iconMap[selectedApp];
  const text = textMap[selectedApp];
  const color = colorMap[selectedApp];
  const url = socials.floatingButton.url;

  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 group"
      aria-label={text}
    >
        <div className={cn(
            "text-xs font-medium text-foreground bg-background/80 backdrop-blur-sm p-2 rounded-md shadow-lg",
            "opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-x-2 group-hover:translate-x-0"
        )}>
            <p className="whitespace-nowrap">
            {text}
            </p>
        </div>
        <div 
            className={cn(
                "relative flex items-center justify-center w-12 h-12 text-white rounded-full shadow-lg transition-colors",
                "animate-pulse-slow group-hover:animate-none",
                color
            )}
        >
            <Icon className="w-6 h-6" />
      </div>
    </Link>
  );
}
