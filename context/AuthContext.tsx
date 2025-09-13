
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { initialUsers, registerUser, findUserByQuizId, findUserByEmail, type RegisterData } from '@/lib/auth';
import { initializeApp, getApps } from 'firebase/app';
import { firebaseConfig } from '@/lib/firebase';

// Initialize Firebase on the client side
if (typeof window !== 'undefined' && !getApps().length) {
  initializeApp(firebaseConfig);
}

interface AuthContextType {
  user: User | null;
  users: User[];
  loading: boolean;
  login: (identifier: string, password: string, isAdminLogin?: boolean) => User | null;
  logout: () => void;
  register: (data: RegisterData) => { success: boolean; quizId?: string; error?: string };
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getStoredUsers = (): User[] => {
    if (typeof window === 'undefined') {
        return initialUsers;
    }
    try {
        const storedUsers = localStorage.getItem('engineering-hub-users');
        const users: User[] = storedUsers ? JSON.parse(storedUsers) : initialUsers;

        // Ensure admin user always exists and is up-to-date.
        const adminUser = initialUsers.find(u => u.role === 'admin')!;
        const adminInList = users.find(u => u.email === adminUser.email);
        if (!adminInList) {
            users.push(adminUser);
        } else if (adminInList.password !== adminUser.password) {
            // This could be a place to update the admin user if needed, but for now we ensure it exists.
        }

        return users;
    } catch (error) {
        console.error("Failed to parse users from localStorage", error);
        return initialUsers;
    }
};

const setStoredUsers = (users: User[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('engineering-hub-users', JSON.stringify(users));
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Effect to load users and current user from localStorage on initial client render
  useEffect(() => {
    const allUsers = getStoredUsers();
    setUsers(allUsers);

    const storedUserJson = localStorage.getItem('engineering-hub-user');
    if (storedUserJson) {
      try {
        const storedUser = JSON.parse(storedUserJson);
        const currentUser = findUserByQuizId(storedUser.quizId, allUsers) || findUserByEmail(storedUser.email, allUsers);
        if (currentUser) {
            setUser(currentUser);
        } else {
            localStorage.removeItem('engineering-hub-user');
        }
      } catch (error) {
          console.error("Failed to parse user from session storage", error);
          localStorage.removeItem('engineering-hub-user');
      }
    }
    setLoading(false);
  }, []); 
  
  const updateUsers = useCallback((newUsers: User[]) => {
      setUsers(newUsers);
      setStoredUsers(newUsers);
  }, []);

  const login = (identifier: string, password: string, isAdminLogin: boolean = false): User | null => {
    const allUsers = getStoredUsers(); // Always get the latest user list for login
    let foundUser: User | undefined;

    if (isAdminLogin) {
        foundUser = findUserByEmail(identifier, allUsers);
        if (foundUser?.role !== 'admin') {
            return null;
        }
    } else {
        foundUser = findUserByQuizId(identifier, allUsers);
    }

    if (foundUser && foundUser.password === password) {
      setUser(foundUser);
      localStorage.setItem('engineering-hub-user', JSON.stringify(foundUser));
      return foundUser;
    }
    return null;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('engineering-hub-user');
  };

  const register = (data: RegisterData): { success: boolean; quizId?: string; error?: string } => {
    const currentUsers = getStoredUsers();
    if (findUserByEmail(data.email, currentUsers)) {
        return { success: false, error: "An account with this email already exists." };
    }
    
    const { newUser, updatedUsers } = registerUser(data, currentUsers);
    updateUsers(updatedUsers);

    return { success: true, quizId: newUser.quizId };
  };

  const updateUser = (updatedUser: User) => {
    const currentUsers = getStoredUsers();
    const userIndex = currentUsers.findIndex(u => u.quizId === updatedUser.quizId);

    if (userIndex > -1) {
        const newUsers = [...currentUsers];
        newUsers[userIndex] = updatedUser;
        updateUsers(newUsers);

        // If the updated user is the currently logged-in user, update the context and storage
        if (user && user.quizId === updatedUser.quizId) {
            setUser(updatedUser);
            localStorage.setItem('engineering-hub-user', JSON.stringify(updatedUser));
        }
    }
  };


  return (
    <AuthContext.Provider value={{ user, users, loading, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
