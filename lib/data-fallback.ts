
      
import type { Course, Semester } from './types';

// This file contains the full, original, default data structure for courses.
// It is used by `initial-content.ts` to build the complete default state
// for the CTEVT admin page. It should not be modified unless the default
// structure of courses needs to change permanently.

const createSemesterStructure = (coursePrefix: string, semesterId: number): Semester => {
  if (semesterId === 1) {
    return {
      id: 1,
      materials: [
        {
          id: `${coursePrefix}-sem-1-syllabus`,
          name: 'Syllabus',
          type: 'syllabus'
        },
        {
          id: `${coursePrefix}-sem-1-qb`,
          name: 'Question Bank',
          type: 'question_bank'
        }
      ],
      subjects: [
        {
          id: `${coursePrefix}-sem-1-math-1`,
          name: 'Engineering Mathematics-I',
          materials: [
            { id: `${coursePrefix}-sem-1-math-1-note-1`, name: 'Math I Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-math-1-note-2`, name: 'Math I Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-math-1-note-3`, name: 'Math I Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-math-1-sol-1`, name: 'Math I Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-1-phy-1`,
          name: 'Engineering Physics-I',
          materials: [
            { id: `${coursePrefix}-sem-1-phy-1-note-1`, name: 'Physics I Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-phy-1-note-2`, name: 'Physics I Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-phy-1-note-3`, name: 'Physics I Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-phy-1-sol-1`, name: 'Physics I Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-1-chem-1`,
          name: 'Engineering Chemistry-I',
          materials: [
            { id: `${coursePrefix}-sem-1-chem-1-note-1`, name: 'Chemistry I Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-chem-1-note-2`, name: 'Chemistry I Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-chem-1-note-3`, name: 'Chemistry I Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-chem-1-sol-1`, name: 'Chemistry I Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-1-comp-app`,
          name: 'Computer Application',
          materials: [
            { id: `${coursePrefix}-sem-1-comp-app-note-1`, name: 'Computer App Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-comp-app-note-2`, name: 'Computer App Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-comp-app-note-3`, name: 'Computer App Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-comp-app-sol-1`, name: 'Computer App Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-1-app-nep`,
          name: 'Applied Nepali',
          materials: [
            { id: `${coursePrefix}-sem-1-app-nep-note-1`, name: 'Nepali Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-app-nep-note-2`, name: 'Nepali Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-app-nep-note-3`, name: 'Nepali Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-app-nep-sol-1`, name: 'Nepali Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-1-app-eng`,
          name: 'Application English',
          materials: [
            { id: `${coursePrefix}-sem-1-app-eng-note-1`, name: 'English Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-app-eng-note-2`, name: 'English Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-app-eng-note-3`, name: 'English Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-1-app-eng-sol-1`, name: 'English Solution', type: 'solution' }
          ]
        }
      ]
    };
  }
  if (semesterId === 2) {
      return {
      id: 2,
      materials: [
        {
          id: `${coursePrefix}-sem-2-syllabus`,
          name: 'Syllabus',
          type: 'syllabus'
        },
        {
          id: `${coursePrefix}-sem-2-qb`,
          name: 'Question Bank',
          type: 'question_bank'
        }
      ],
      subjects: [
        {
          id: `${coursePrefix}-sem-2-app-mech`,
          name: 'Applied Mechanics',
          materials: [
            { id: `${coursePrefix}-sem-2-app-mech-note-1`, name: 'App Mechanics Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-app-mech-note-2`, name: 'App Mechanics Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-app-mech-note-3`, name: 'App Mechanics Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-app-mech-sol-1`, name: 'App Mechanics Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-2-phy-2`,
          name: 'Engineering Physics-II',
          materials: [
            { id: `${coursePrefix}-sem-2-phy-2-note-1`, name: 'Physics II Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-phy-2-note-2`, name: 'Physics II Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-phy-2-note-3`, name: 'Physics II Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-phy-2-sol-1`, name: 'Physics II Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-2-chem-2`,
          name: 'Engineering Chemistry-II',
          materials: [
            { id: `${coursePrefix}-sem-2-chem-2-note-1`, name: 'Chemistry II Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-chem-2-note-2`, name: 'Chemistry II Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-chem-2-note-3`, name: 'Chemistry II Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-chem-2-sol-1`, name: 'Chemistry II Solution', type: 'solution' }
          ]
        },
        {
          id: `${coursePrefix}-sem-2-math-2`,
          name: 'Engineering Mathematics-II',
          materials: [
            { id: `${coursePrefix}-sem-2-math-2-note-1`, name: 'Math II Note by First Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-math-2-note-2`, name: 'Math II Note by Second Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-math-2-note-3`, name: 'Math II Note by Third Writer', type: 'notes' },
            { id: `${coursePrefix}-sem-2-math-2-sol-1`, name: 'Math II Solution', type: 'solution' }
          ]
        }
      ]
    };
  }

  // Generic semester structure for semesters 3-6
  return {
    id: semesterId,
    materials: [
      { id: `${coursePrefix}-sem-${semesterId}-syllabus`, name: 'Syllabus', type: 'syllabus' },
      { id: `${coursePrefix}-sem-${semesterId}-qb`, name: 'Question Bank', type: 'question_bank' }
    ],
    subjects: [
      {
        id: `${coursePrefix}-sem-${semesterId}-sub-1`,
        name: `Subject 1`,
        materials: [
          { id: `${coursePrefix}-sem-${semesterId}-sub-1-note-1`, name: 'Note by First Writer', type: 'notes' },
          { id: `${coursePrefix}-sem-${semesterId}-sub-1-note-2`, name: 'Note by Second Writer', type: 'notes' },
          { id: `${coursePrefix}-sem-${semesterId}-sub-1-note-3`, name: 'Note by Third Writer', type: 'notes' },
          { id: `${coursePrefix}-sem-${semesterId}-sub-1-sol-1`, name: 'Solution', type: 'solution' }
        ]
      },
       {
        id: `${coursePrefix}-sem-${semesterId}-sub-2`,
        name: `Subject 2`,
        materials: [
          { id: `${coursePrefix}-sem-${semesterId}-sub-2-note-1`, name: 'Note by First Writer', type: 'notes' },
          { id: `${coursePrefix}-sem-${semesterId}-sub-2-note-2`, name: 'Note by Second Writer', type: 'notes' },
          { id: `${coursePrefix}-sem-${semesterId}-sub-2-note-3`, name: 'Note by Third Writer', type: 'notes' },
          { id: `${coursePrefix}-sem-${semesterId}-sub-2-sol-1`, name: 'Solution', type: 'solution' }
        ]
      }
    ]
  };
};

export const courses: Course[] = [
  {
    id: 'engineering-all',
    name: 'Engineering All',
    icon: 'Lightbulb',
    image: '',
    semesters: [
      createSemesterStructure('eng-all', 1),
      createSemesterStructure('eng-all', 2)
    ]
  },
  {
    id: 'civil-engineering',
    name: 'Civil Engineering',
    icon: 'HardHat',
    image: '',
    semesters: [
      createSemesterStructure('civil', 1),
      createSemesterStructure('civil', 2),
      createSemesterStructure('civil', 3),
      createSemesterStructure('civil', 4),
      createSemesterStructure('civil', 5),
      createSemesterStructure('civil', 6)
    ]
  },
   {
    id: 'computer-engineering',
    name: 'Computer Engineering',
    icon: 'CircuitBoard',
    image: '',
    semesters: [
      createSemesterStructure('comp', 1),
      createSemesterStructure('comp', 2),
      createSemesterStructure('comp', 3),
      createSemesterStructure('comp', 4),
      createSemesterStructure('comp', 5),
      createSemesterStructure('comp', 6)
    ]
  },
  {
    id: 'electrical-engineering',
    name: 'Electrical Engineering',
    icon: 'Zap',
    image: '',
    semesters: [
      createSemesterStructure('elec', 1),
      createSemesterStructure('elec', 2),
      createSemesterStructure('elec', 3),
      createSemesterStructure('elec', 4),
      createSemesterStructure('elec', 5),
      createSemesterStructure('elec', 6)
    ]
  },
  {
    id: 'mechanical-engineering',
    name: 'Mechanical Engineering',
    icon: 'Cog',
    image: '',
    semesters: [
      createSemesterStructure('mech', 1),
      createSemesterStructure('mech', 2),
      createSemesterStructure('mech', 3),
      createSemesterStructure('mech', 4),
      createSemesterStructure('mech', 5),
      createSemesterStructure('mech', 6)
    ]
  },
  {
    id: 'geomatics-engineering',
    name: 'Geomatics Engineering',
    icon: 'Globe',
    image: '',
    semesters: [
      createSemesterStructure('geo', 1),
      createSemesterStructure('geo', 2),
      createSemesterStructure('geo', 3),
      createSemesterStructure('geo', 4),
      createSemesterStructure('geo', 5),
      createSemesterStructure('geo', 6)
    ]
  },
];
