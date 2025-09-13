
'use server';

import fs from 'fs/promises';
import path from 'path';
import type { Course, Material } from '@/lib/types';
import { z } from 'zod';
import { getCtvtData, updateCtvtData } from '../../actions';
import { getContentData, updateContentData } from '@/lib/content';

const addMaterialSchema = z.object({
  courseId: z.string().min(1),
  semesterId: z.number(),
  materialName: z.string().min(1, 'Material name cannot be empty.'),
});

export async function addCustomMaterialToAction(input: {
    courseId: string;
    semesterId: number;
    materialName: string;
}): Promise<{ success: boolean; error?: string }> {
    const validation = addMaterialSchema.safeParse(input);
    if (!validation.success) {
        return { success: false, error: validation.error.flatten().fieldErrors.materialName?.[0] };
    }

    const { courseId, semesterId, materialName } = validation.data;

    try {
        const courses = await getCtvtData();
        const contentData = await getContentData();

        const courseIndex = courses.findIndex(c => c.id === courseId);
        if (courseIndex === -1) {
            return { success: false, error: 'Course not found.' };
        }

        const semesterIndex = courses[courseIndex].semesters.findIndex(s => s.id === semesterId);
        if (semesterIndex === -1) {
            return { success: false, error: 'Semester not found in the specified course.' };
        }
        
        // This is the custom material type/category, e.g., "custom-mini-solution"
        const newMaterialType = `custom-${materialName.toLowerCase().replace(/\s+/g, '-')}`;
        
        // This is the ID for the first actual material instance of this new type
        const newMaterialId = `${newMaterialType}-${Date.now()}`;
        const newMaterialName = `New ${materialName}`;

        const newMaterial: Material = {
            id: newMaterialId,
            name: newMaterialName,
            type: newMaterialType,
        };

        if (!courses[courseIndex].semesters[semesterIndex].materials) {
            courses[courseIndex].semesters[semesterIndex].materials = [];
        }

        courses[courseIndex].semesters[semesterIndex].materials!.push(newMaterial);

        // Also add a default link entry for this new material
        if (!contentData.courseMaterials) {
            contentData.courseMaterials = {};
        }
        contentData.courseMaterials[newMaterialId] = {
            url: '',
            isComingSoon: true,
            statusText: 'Coming Soon'
        };

        await Promise.all([
            updateCtvtData(courses),
            updateContentData(contentData)
        ]);


        return { success: true };

    } catch (error) {
        console.error('Failed to add custom material:', error);
        return { success: false, error: 'An unexpected error occurred while saving the material.' };
    }
}


const deleteMaterialSchema = z.object({
    materialId: z.string().min(1),
});

export async function deleteCustomMaterialAction(input: { materialId: string }): Promise<{ success: boolean; error?: string }> {
    const validation = deleteMaterialSchema.safeParse(input);
    if (!validation.success) {
        return { success: false, error: 'Invalid material ID provided.' };
    }

    const { materialId } = validation.data;

    try {
        const courses = await getCtvtData();
        const contentData = await getContentData();
        let materialFoundAndDeleted = false;

        for (const course of courses) {
            for (const semester of course.semesters) {
                if (semester.materials) {
                    const initialLength = semester.materials.length;
                    semester.materials = semester.materials.filter(m => {
                        // We check for type prefix to ensure only custom materials are deleted this way.
                        // Standard materials (notes, solution etc) should not be deleted from here.
                        if (m.id === materialId && m.type.startsWith('custom-')) {
                             // Also remove the corresponding link data
                            if(contentData.courseMaterials && contentData.courseMaterials[m.id]) {
                                delete contentData.courseMaterials[m.id];
                            }
                            return false; // Remove from materials array
                        }
                        return true;
                    });
                    if (semester.materials.length < initialLength) {
                        materialFoundAndDeleted = true;
                        break; 
                    }
                }
            }
            if (materialFoundAndDeleted) break;
        }

        if (!materialFoundAndDeleted) {
            return { success: false, error: 'Custom material not found or it is a standard material type that cannot be deleted from here.' };
        }

        await Promise.all([
            updateCtvtData(courses),
            updateContentData(contentData)
        ]);

        return { success: true };

    } catch (error) {
        console.error('Failed to delete custom material:', error);
        return { success: false, error: 'An unexpected error occurred while deleting the material.' };
    }
}
