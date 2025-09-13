'use server';

import fs from 'fs/promises';
import path from 'path';
import { z } from 'zod';

const secretsFilePath = path.join(process.cwd(), 'src', 'lib', 'secrets.json');

const secretsSchema = z.object({
    resendApiKey: z.string().optional(),
    nodemailer: z.object({
        emailUser: z.string().optional(),
        emailPassword: z.string().optional(),
    }).optional(),
});

export type Secrets = z.infer<typeof secretsSchema>;

const initialSecrets: Secrets = {
    resendApiKey: '',
    nodemailer: {
        emailUser: '',
        emailPassword: '',
    }
};

// Helper to read the secrets file
export async function getSecrets(): Promise<Secrets> {
    try {
        await fs.access(secretsFilePath);
        const fileContent = await fs.readFile(secretsFilePath, 'utf-8');
        if (fileContent.trim() === '') {
            return initialSecrets;
        }
        const parsed = secretsSchema.parse(JSON.parse(fileContent));
        return {
            ...initialSecrets,
            ...parsed,
            nodemailer: {
                ...initialSecrets.nodemailer,
                ...parsed.nodemailer,
            }
        };
    } catch (error) {
        // If file doesn't exist or is invalid, return the initial empty state
        return initialSecrets;
    }
}

// Helper to write to the secrets file
export async function saveSecrets(data: Secrets): Promise<{ success: boolean; error?: string }> {
    try {
        const validatedData = secretsSchema.parse(data);
        await fs.writeFile(secretsFilePath, JSON.stringify(validatedData, null, 2), 'utf-8');
        return { success: true };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: "Invalid data format." };
        }
        console.error('Failed to write to secrets file:', error);
        return { success: false, error: 'Could not save secrets.' };
    }
}
