
import type { User } from './types';

// This is a mock database. In a real application, this data would be stored
// in a secure database like Firebase Firestore or a SQL database.
export const initialUsers: User[] = [
    {
        quizId: 'ADMIN01',
        fullName: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        qualification: 'admin',
        gender: 'male',
        address: 'Admin Tower',
        role: 'admin',
        quizDetails: { rank: 'N/A' }
    }
];

// Helper to generate a unique quiz ID
const generateQuizId = (existingUsers: User[]): string => {
  let newQuizId;
  let isUnique = false;
  while (!isUnique) {
    const randomPart = Math.floor(1000 + Math.random() * 9000); // Generates a 4-digit number
    newQuizId = `EH${randomPart}`;
    isUnique = !existingUsers.some(user => user.quizId === newQuizId);
  }
  return newQuizId!;
};


export interface RegisterData {
    name: string;
    email: string;
    password: string;
    qualification: string;
    gender: 'male' | 'female' | string;
}

// Function to register a new user
export const registerUser = (data: RegisterData, existingUsers: User[]): { newUser: User, updatedUsers: User[] } => {
    
    const newQuizId = generateQuizId(existingUsers);

    const newUser: User = {
        fullName: data.name,
        email: data.email,
        password: data.password, // In a real app, this should be hashed!
        qualification: data.qualification,
        gender: data.gender as 'male' | 'female',
        quizId: newQuizId,
        address: '', // empty by default
        role: 'user',
        quizDetails: {
            rank: 'N/A', // Default rank
        },
    };

    const updatedUsers = [...existingUsers, newUser];
    return { newUser, updatedUsers };
};

// Function to find a user by their email
export const findUserByEmail = (email: string, userList: User[]): User | undefined => {
    if (!email || !userList) return undefined;
    return userList.find(user => user.email.toLowerCase() === email.toLowerCase());
};

// Function to find a user by their Quiz ID
export const findUserByQuizId = (quizId: string, userList: User[]): User | undefined => {
    if (!quizId || !userList) return undefined;
    return userList.find(user => user.quizId.toUpperCase() === quizId.toUpperCase());
}
