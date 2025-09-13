
import type { Course, Quiz, Semester, McqCollection, OldQuestionSet } from './types';
import { courses as fallbackCourses } from './data-fallback';

// NOTE: The `courses` data is now managed in `ctevt-data.json`. 
// This file serves as a fallback or for initial data structure reference.
// Any changes to course structure should be done through the admin panel.

export const courses: Course[] = fallbackCourses.map(c => ({
  ...c,
  semesters: [] // Keep semesters empty here to avoid duplication of data
}));


// QUIZZES ARE NOW MANAGED IN `quizzes-db.json` via the admin panel.
// This array is now only for fallback or initial structure reference.
export const quizzes: Quiz[] = [];


export const learningMaterialsDatabase = [
    { id: 'lm1', topic: 'Electrical Resistance', type: 'notes', content: 'Notes on Ohm\'s Law and Electrical Resistance.' },
    { id: 'lm2', topic: 'Thermal Conductivity', type: 'notes', content: 'Detailed document explaining thermal properties of materials.' },
    { id: 'lm3', topic: 'CPU Architecture', type: 'question_bank', content: 'Question bank on computer architecture and CPU components.' },
    { id: 'lm4', topic: 'Bridge Types', type: 'solution', content: 'Solutions to common questions about bridge engineering.' },
    { id: 'lm5', topic: 'Network Security', type: 'notes', content: 'Comprehensive notes on network firewalls and security protocols.' },
    { id: 'lm6', topic: 'Cement Types', type: 'notes', content: 'A guide to different types of cement and their uses.' },
    { id: 'lm7', topic: 'Concrete Hydration', type: 'question_bank', content: 'Questions about the chemical process of concrete hydration.' },
    { id: 'lm8', topic: 'Foundation Engineering', type: 'notes', content: 'Introduction to shallow and deep foundations.' },
    { id: 'lm9', topic: 'Data Structures', type: 'notes', content: 'In-depth notes on Stacks, Queues, and other data structures.' },
    { id: 'lm10', topic: 'Algorithm Complexity', type: 'solution', content: 'Solved problems on analyzing algorithm time complexity.' },
];

export const mcqCollections: McqCollection[] = [
  {
    "id": "mcq-civil",
    "discipline": "Civil Engineering",
    "files": [
      {
        "id": "mcq-civil-1",
        "name": "MCQ Collection - Set A",
        "url": "#"
      },
      {
        "id": "mcq-civil-2",
        "name": "MCQ Collection - Set B",
        "url": "#"
      },
      {
        "id": "mcq-mcq-civil-1757677955228",
        "name": "New MCQ Set",
        "url": ""
      }
    ]
  },
  {
    "id": "mcq-computer",
    "discipline": "Computer Engineering",
    "files": [
      {
        "id": "mcq-comp-1",
        "name": "MCQ Collection - Set A",
        "url": "#"
      },
      {
        "id": "mcq-comp-2",
        "name": "MCQ Collection - Set B",
        "url": "#"
      }
    ]
  },
  {
    "id": "mcq-electrical",
    "discipline": "Electrical Engineering",
    "files": [
      {
        "id": "mcq-elec-1",
        "name": "MCQ Collection - Set A",
        "url": "#"
      },
      {
        "id": "mcq-elec-2",
        "name": "MCQ Collection - Set B",
        "url": "#"
      }
    ]
  },
  {
    "id": "mcq-mechanical",
    "discipline": "Mechanical Engineering",
    "files": [
      {
        "id": "mcq-mech-1",
        "name": "MCQ Collection - Set A",
        "url": "#"
      },
      {
        "id": "mcq-mech-2",
        "name": "MCQ Collection - Set B",
        "url": "#"
      }
    ]
  },
  {
    "id": "mcq-geomatics",
    "discipline": "Geomatics Engineering",
    "files": [
      {
        "id": "mcq-geom-1",
        "name": "MCQ Collection - Set A",
        "url": "#"
      },
      {
        "id": "mcq-geom-2",
        "name": "MCQ Collection - Set B",
        "url": "#"
      }
    ]
  }
];

export const oldQuestionSets: OldQuestionSet[] = [
  {
    "id": "civil-2078",
    "discipline": "Civil Engineering",
    "year": 2078,
    "url": "#",
    "name": "Civil Engineering Exam Paper - 2078"
  },
  {
    "id": "civil-2076",
    "discipline": "Civil Engineering",
    "year": 2076,
    "url": "#",
    "name": "Civil Engineering Exam Paper - 2076"
  },
  {
    "id": "computer-2078",
    "discipline": "Computer Engineering",
    "year": 2078,
    "url": "#",
    "name": "Computer Engineering Exam Paper - 2078"
  },
  {
    "id": "computer-2075",
    "discipline": "Computer Engineering",
    "year": 2075,
    "url": "#",
    "name": "Computer Engineering Exam Paper - 2075"
  },
  {
    "id": "electrical-2077",
    "discipline": "Electrical Engineering",
    "year": 2077,
    "url": "#",
    "name": "Electrical Engineering Exam Paper - 2077"
  },
  {
    "id": "geomatics-2078",
    "discipline": "Geomatics Engineering",
    "year": 2078,
    "url": "#",
    "name": "Geomatics Engineering Exam Paper - 2078"
  },
  {
    "id": "old-q-civil-engineering-1757678125589",
    "discipline": "Civil Engineering",
    "year": 2025,
    "name": "Civil Engineering Exam Paper - 2025",
    "url": ""
  }
];

