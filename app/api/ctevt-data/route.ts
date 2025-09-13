
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const ctevtDataPath = path.join(process.cwd(), 'src', 'lib', 'ctevt-data.json');

export async function GET(request: Request) {
  try {
    const fileContent = await fs.readFile(ctevtDataPath, 'utf-8');
    const data = JSON.parse(fileContent);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to read CTEVT data:", error);
    // If the file doesn't exist, you might want to return an empty course list
    // or a default structure. For now, we return an error.
    return NextResponse.json({ error: 'Failed to load course data.' }, { status: 500 });
  }
}
