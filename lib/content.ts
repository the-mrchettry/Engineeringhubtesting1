
'use server';

import fs from 'fs/promises';
import path from 'path';
import { getInitialContentData } from './initial-content';

// Define the structure of our content data
export interface ManagedLink {
    url: string;
    isComingSoon: boolean;
    statusText?: string;
}

export interface ContentData {
    importantFiles: {
        'academic-calendar'?: ManagedLink;
        [key: string]: ManagedLink | undefined; // Allow other string keys
    };
    courseMaterials: {
        [materialId: string]: ManagedLink;
    };
    mcqLinks: {
        [mcqId: string]: ManagedLink;
    };
    oldQuestionLinks: {
        [oldQuestionId: string]: ManagedLink;
    }
}

const CONTENT_DB_PATH = path.join(process.cwd(), 'src', 'lib', 'content-db.json');
const initialContent = getInitialContentData();

/**
 * Retrieves the entire content data object from the server-side JSON file.
 * If the file doesn't exist, it creates it with initial data.
 * @returns {Promise<ContentData>} The parsed content data.
 */
export async function getContentData(): Promise<ContentData> {
    try {
        await fs.access(CONTENT_DB_PATH);
        const storedContent = await fs.readFile(CONTENT_DB_PATH, 'utf-8');
        if (!storedContent) {
            // File is empty, write initial data and return it
            await fs.writeFile(CONTENT_DB_PATH, JSON.stringify(initialContent, null, 2), 'utf-8');
            return initialContent;
        }

        const parsed = JSON.parse(storedContent);
        // Deep merge to ensure all properties from initialContent are present
        return {
            importantFiles: { ...initialContent.importantFiles, ...parsed.importantFiles },
            courseMaterials: { ...initialContent.courseMaterials, ...parsed.courseMaterials },
            mcqLinks: { ...initialContent.mcqLinks, ...parsed.mcqLinks },
            oldQuestionLinks: { ...initialContent.oldQuestionLinks, ...parsed.oldQuestionLinks },
        };
    } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') {
            // File doesn't exist, create it with initial data
            await fs.writeFile(CONTENT_DB_PATH, JSON.stringify(initialContent, null, 2), 'utf-8');
            return initialContent;
        }
        console.error("Failed to read or parse content data from content-db.json", e);
        // On other errors, return the default static content
        return initialContent;
    }
};

/**
 * Updates and saves the entire content data object to the server-side JSON file.
 * @param {ContentData} data - The new content data object to save.
 * @returns {Promise<void>}
 */
export async function updateContentData(data: ContentData): Promise<void> {
    try {
        await fs.writeFile(CONTENT_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error("Failed to write to content-db.json", error);
        throw new Error("Could not update the content database file.");
    }
};
