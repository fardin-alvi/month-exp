import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import React, { createContext, useEffect, useState } from 'react';
import { auth } from '../Firebase/Firebase.init';

export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 1. Create User Function
    const CreateUser = (email, password) => {
        return createUserWithEmailAndPassword(auth, email, password);
    };

    // 2. Sign In Function
    const signInUser = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    // 3. Logout Function
    const logOut = () => {
        return signOut(auth);
    };

    // 4. Track User State Real-time
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const authInfo = {
        user,
        loading,
        CreateUser,
        signInUser,
        logOut
    };

    return (
        <AuthContext.Provider value={authInfo}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;