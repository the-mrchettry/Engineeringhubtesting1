

import type { LucideIcon } from 'lucide-react';
import type { firestore } from 'firebase-admin';

// This is the editable representation of a material in the admin panel
export type Material = {
  id: string;
  name: string;
  type: 'syllabus' | 'notes' | 'question_bank' | 'solution' | string; // Allow custom strings
  url?: string; // URL is optional as it's managed separately
};

export type CustomMaterialType = {
    id: string;
    name: string; // e.g., "Mini Solution"
    type: string; // e.g., "mini-solution"
};

export type Subject = {
    id: string;
    name: string;
    materials: Material[];
}

export type Semester = {
  id: number;
  subjects?: Subject[];
  materials?: Material[]; // For semester-level materials like syllabus/QB
};

export type Course = {
  id: string;
  name: string;
  icon: string; // Storing icon name as a string
  semesters: Semester[];
  image: string;
};

export type MCQ = {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
};

export type McqCollectionFile = {
  id: string;
  name: string;
  url: string;
};

export type McqCollection = {
  id: string;
  discipline: string; // e.g., 'Civil Engineering'
  files: McqCollectionFile[];
};

export type OldQuestionSet = {
    id: string;
    discipline: string;
    year: number;
    url: string;
    name: string;
};

export type Quiz = {
  id:string;
  title: string;
  description: string;
  discipline: string;
  questions: MCQ[];
  image: string;
  displayStatus: 'published' | 'coming-soon' | 'not-available' | 'not-showing';
  quizType: 'main' | 'simple';
};

export type User = {
    quizId: string;
    fullName: string;
    email: string;
    password?: string; // Should be handled securely, not stored plaintext
    qualification: string;
    gender: 'male' | 'female' | string;
    address: string;
    avatarUrl?: string; // Added for profile photo
    role?: 'admin' | 'user'; // Add role property
    quizDetails: {
        rank: string;
    };
};

export type FirestoreLeaderboardEntry = {
    userId: string;
    name: string;
    score: number;
    correct: number;
    incorrect: number;
    time: string;
    discipline: string;
    timestamp: firestore.FieldValue;
};

export type LeaderboardEntry = {
    rank: number;
    userId: string;
    name: string;
    score: number;
    correct: number;
    incorrect: number;
    time: string;
    discipline: string;
};

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  width: number;
  height: number;
};

export interface SocialLinks {
  followUs: {
    facebook: string;
    instagram: string;
    twitter: string;
    whatsapp: string;
    [key: string]: string; // Index signature
  };
  followGroup: {
    facebookPage: string;
    whatsappGroup: string;
  };
  floatingButton: {
    enabled: boolean;
    url: string;
    app: 'facebook' | 'whatsapp' | 'instagram' | 'twitter';
  };
}
