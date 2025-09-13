
'use server';

import fs from 'fs/promises';
import path from 'path';
import { z } from 'zod';
import type { SocialLinks } from '@/lib/types';


// --- Social Links Management ---
const socialsDbPath = path.join(process.cwd(), 'src', 'lib', 'socials-db.json');

const socialLinksSchema = z.object({
  followUs: z.object({
    facebook: z.string().url().or(z.literal('')),
    instagram: z.string().url().or(z.literal('')),
    twitter: z.string().url().or(z.literal('')),
    whatsapp: z.string().url().or(z.literal('')),
  }),
  followGroup: z.object({
    facebookPage: z.string().url().or(z.literal('')),
    whatsappGroup: z.string().url().or(z.literal('')).or(z.literal('#')),
  }),
  floatingButton: z.object({
    enabled: z.boolean(),
    url: z.string().url().or(z.literal('')),
    app: z.enum(['facebook', 'whatsapp', 'instagram', 'twitter']),
  }),
});

const defaultSocialLinks: SocialLinks = {
  followUs: { facebook: '', instagram: '', twitter: '', whatsapp: '' },
  followGroup: { facebookPage: '', whatsappGroup: '#' },
  floatingButton: { enabled: true, url: '', app: 'facebook' },
};

export async function getSocialLinks(): Promise<SocialLinks> {
    try {
        const fileContent = await fs.readFile(socialsDbPath, 'utf-8');
        const data = JSON.parse(fileContent);
        // Merge with defaults to ensure new properties like `app` are present
        const parsedData = socialLinksSchema.parse({
            ...defaultSocialLinks,
            ...data,
            followUs: { ...defaultSocialLinks.followUs, ...data.followUs },
            followGroup: { ...defaultSocialLinks.followGroup, ...data.followGroup },
            floatingButton: { ...defaultSocialLinks.floatingButton, ...data.floatingButton },
        });
        return parsedData;
    } catch (error) {
        console.error("Failed to read or parse social links DB:", error);
        // On error, write the default file to ensure it's valid for next time
        await fs.writeFile(socialsDbPath, JSON.stringify(defaultSocialLinks, null, 2), 'utf-8');
        return defaultSocialLinks;
    }
}

export async function saveSocialLinks(links: SocialLinks): Promise<{ success: boolean, error?: string }> {
    try {
        const validatedLinks = socialLinksSchema.parse(links);
        await fs.writeFile(socialsDbPath, JSON.stringify(validatedLinks, null, 2), 'utf-8');
        return { success: true };
    } catch (error) {
         if (error instanceof z.ZodError) {
            return { success: false, error: "Invalid data format: " + error.message };
        }
        console.error('Failed to write to socials DB file:', error);
        return { success: false, error: 'Could not save social links.' };
    }
}
