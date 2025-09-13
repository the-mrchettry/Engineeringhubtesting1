
'use server';

import fs from 'fs/promises';
import path from 'path';
import type { ImagePlaceholder } from '@/lib/types';
import type { LeaderboardEntry, Course, McqCollection, OldQuestionSet, Quiz } from '@/lib/types';
import { z } from 'zod';


// --- Image Management ---
const imageJsonFilePath = path.join(process.cwd(), 'src', 'lib', 'placeholder-images.json');

export async function getImagePlaceholders(): Promise<ImagePlaceholder[]> {
    try {
        const fileContent = await fs.readFile(imageJsonFilePath, 'utf-8');
        const data = JSON.parse(fileContent);
        return data.placeholderImages || [];
    } catch (error) {
        console.error("Failed to read image placeholders:", error);
        // If the file doesn't exist or is invalid, return an empty array
        return [];
    }
}

export async function updateImagePlaceholders(images: ImagePlaceholder[]): Promise<void> {
    try {
        const newData = { placeholderImages: images };
        // The `null, 2` arguments pretty-print the JSON, making it human-readable.
        await fs.writeFile(imageJsonFilePath, JSON.stringify(newData, null, 2), 'utf-8');
    } catch (error) {
        console.error("Failed to write image placeholders:", error);
        throw new Error("Could not update the image placeholders file.");
    }
}


// --- Leaderboard Management ---
const leaderboardDbPath = path.join(process.cwd(), 'src', 'lib', 'leaderboard-db.json');

export async function getFullLeaderboard(): Promise<Omit<LeaderboardEntry, 'rank'>[]> {
    try {
        const fileContent = await fs.readFile(leaderboardDbPath, 'utf-8');
        return fileContent ? JSON.parse(fileContent) : [];
    } catch (error) {
        console.error("Failed to read leaderboard DB:", error);
        return [];
    }
}

export async function updateFullLeaderboard(entries: Omit<LeaderboardEntry, 'rank'>[]): Promise<void> {
    try {
        await fs.writeFile(leaderboardDbPath, JSON.stringify(entries, null, 2), 'utf-8');
    } catch (error) {
        console.error("Failed to write leaderboard DB:", error);
        throw new Error("Could not update the leaderboard file.");
    }
}


// --- Quiz Management ---
const quizDbPath = path.join(process.cwd(), 'src', 'lib', 'quizzes-db.json');

export async function getQuizzes(): Promise<Quiz[]> {
    try {
        const fileContent = await fs.readFile(quizDbPath, 'utf-8');
        return JSON.parse(fileContent) || [];
    } catch (error) {
        console.error("Failed to read quizzes DB:", error);
        return [];
    }
}

export async function updateQuizzes(quizzes: Quiz[]): Promise<void> {
    try {
        await fs.writeFile(quizDbPath, JSON.stringify(quizzes, null, 2), 'utf-8');
    } catch (error) {
        console.error("Failed to write quizzes DB:", error);
        throw new Error("Could not update the quizzes file.");
    }
}


// --- CTEVT, MCQs, Old Questions Data Management ---
const dataFilePath = path.join(process.cwd(), 'src', 'lib', 'data.ts');

// A helper function to read the TS file and extract a specific variable
async function readDataVariable<T>(variableName: string): Promise<T[]> {
    try {
        const fileContent = await fs.readFile(dataFilePath, 'utf-8');
        // This is a simplified parser. It assumes the variable is exported and assigned an array literal.
        const regex = new RegExp(`export const ${variableName}:.*? = ([\\s\\S]*?);`, 'm');
        const match = fileContent.match(regex);
        if (match && match[1]) {
            // The matched group is a string representation of the array.
            // We need to make it valid JSON to parse it. This is tricky and brittle.
            // A safer way is to convert the .ts file to a .json file for data.
            // For now, we'll try to evaluate it carefully.
            // WARNING: Using eval or Function can be dangerous. Here we trust the source file.
            return new Function(`return ${match[1]}`)();
        }
        return [];
    } catch (error) {
        console.error(`Failed to read ${variableName} from data.ts:`, error);
        return [];
    }
}


// A helper to write a variable back to the TS file
async function writeDataVariable<T>(variableName: string, data: T[]): Promise<void> {
    try {
        let fileContent = await fs.readFile(dataFilePath, 'utf-8');
        const dataString = JSON.stringify(data, null, 2);
        
        const regex = new RegExp(`(export const ${variableName}:.*? = )([\\s\\S]*?);`, 'm');

        if (regex.test(fileContent)) {
             fileContent = fileContent.replace(regex, `$1${dataString};`);
        } else {
            // Fallback: append if not found (shouldn't happen)
            fileContent += `\nexport const ${variableName}: any[] = ${dataString};\n`;
        }

        await fs.writeFile(dataFilePath, fileContent, 'utf-8');
    } catch (error) {
        console.error(`Failed to write ${variableName} to data.ts:`, error);
        throw new Error(`Could not update the ${variableName} data file.`);
    }
}


export async function getCtvtData(): Promise<Course[]> {
    try {
        const fileContent = await fs.readFile(path.join(process.cwd(), 'src', 'lib', 'ctevt-data.json'), 'utf-8');
        const data = JSON.parse(fileContent);
        return data.courses || [];
    } catch (error) {
        console.error("Failed to read CTEVT data:", error);
        return [];
    }
}

export async function updateCtvtData(courses: Course[]): Promise<void> {
    try {
        const dataToSave = { courses };
        await fs.writeFile(path.join(process.cwd(), 'src', 'lib', 'ctevt-data.json'), JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (error) {
        console.error("Failed to write CTEVT data:", error);
        throw new Error("Could not update the CTEVT data file.");
    }
}


export async function getMcqData(): Promise<McqCollection[]> {
    return await readDataVariable<McqCollection>('mcqCollections');
}

export async function updateMcqData(data: McqCollection[]): Promise<void> {
    await writeDataVariable('mcqCollections', data);
}

export async function getOldQuestionData(): Promise<OldQuestionSet[]> {
    return await readDataVariable<OldQuestionSet>('oldQuestionSets');
}

export async function updateOldQuestionData(data: OldQuestionSet[]): Promise<void> {
    await writeDataVariable('oldQuestionSets', data);
}
