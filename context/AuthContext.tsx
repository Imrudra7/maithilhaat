'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '@/lib/services/auth-service';
import { cartService } from '@/lib/services/cart-service';
import { LoginResponse } from '@/types/auth';

export interface AuthUser {
    id?: string;
    email?: string;
    fullName?: string;
    name?: string;
    roles?: string[];
    [key: string]: unknown;
}

interface AuthContextType {
    user: AuthUser | null;       // 🔥 Poora user object (name, email, etc.)
    isLoggedIn: boolean;
    userRoles: string[];
    isLoading: boolean;
    login: (data: AuthUser | LoginResponse) => void;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRoles, setUserRoles] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // 1. Session Verification: Page load par backend se pucho "Main kaun hoon?"
    useEffect(() => {
        const verifySession = async () => {
            try {
                // Backend ka /auth/me endpoint hit karo 
                const userData = await authService.getCurrentUser();

                if (userData) {
                    cartService.setAuthenticated(true);
                    setUser(userData);
                    setIsLoggedIn(true);
                    setUserRoles(userData.roles || []);
                    void cartService.syncGuestCartToServer();
                } else {
                    cartService.setAuthenticated(false);
                }
            } catch (err) {
                // Agar token expired hai ya cookie nahi hai
                cartService.setAuthenticated(false);
                setIsLoggedIn(false);
                setUser(null);
                setUserRoles([]);
            } finally {
                setIsLoading(false);
            }
        };

        verifySession();
    }, []);

    // 2. Login function: Jab login success ho jaye
    const login = (userData: AuthUser | LoginResponse) => {
        cartService.setAuthenticated(true);
        setUser(userData as AuthUser);
        setIsLoggedIn(true);
        setUserRoles(userData.roles || []);
        void cartService.syncGuestCartToServer();
    };

    const logout = async () => {
        setIsLoading(true); // Loading chalu karo taaki components re-render na hon bematlab
        try {
            await authService.logout();
        } catch (err) {
            console.error("Logout API failed, but clearing local state anyway", err);
        } finally {
            // 🧹 State saaf karo chahe API fail ho ya pass
            cartService.setAuthenticated(false);
            setUser(null);
            setIsLoggedIn(false);
            setUserRoles([]);
            setIsLoading(false);

            // Sab kuch clear karne ke baad hi redirect karo
            window.location.href = '/login';
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoggedIn, userRoles, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};