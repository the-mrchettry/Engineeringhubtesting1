

import type { ContentData } from './content';
import { courses as defaultCourses } from './data-fallback';
import type { Course } from './types';


// This function generates the initial state of the content links
// based on the static course data.
export const getInitialContentData = (): ContentData & { courses: Course[] } => {
  const courseMaterials: ContentData['courseMaterials'] = {};
  
  // Populate courseMaterials from the static `courses` data
  defaultCourses.forEach(course => {
    course.semesters.forEach(semester => {
      // Semester-level materials
      semester.materials?.forEach(material => {
        courseMaterials[material.id] = {
          url: material.url || '',
          isComingSoon: !material.url,
          statusText: material.url ? '' : 'Coming Soon',
        };
      });
      // Subject-level materials
      semester.subjects?.forEach(subject => {
        subject.materials.forEach(material => {
          courseMaterials[material.id] = {
            url: material.url || '',
            isComingSoon: !material.url,
            statusText: material.url ? '' : 'Coming Soon',
          };
        });
      });
    });
  });

  return {
    courses: defaultCourses,
    importantFiles: {
      'academic-calendar': {
        url: '',
        isComingSoon: true,
        statusText: 'Coming Soon',
      },
    },
    courseMaterials: courseMaterials,
    mcqLinks: {
      // Add initial MCQ links if necessary, or leave empty
    },
    oldQuestionLinks: {
      // Add initial Old Question links if necessary, or leave empty
    },
  };
};

