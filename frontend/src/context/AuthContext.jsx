import { useState } from "react";
import { AuthContext } from "./AuthContext";
import { loginUser as apiLogin, registerUser as apiRegister } from "../services/api";

const getInitialUser = () => {
    const stored = localStorage.getItem("kanteen_user");
    if (!stored) return null;
    try {
        return JSON.parse(stored);
    } catch {
        return null;
    }
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getInitialUser);
    const loading = false;

    const persist = (userData) => {
        setUser(userData);
        localStorage.setItem("kanteen_user", JSON.stringify(userData));
    };

    const login = async (email, password) => {
        const { data } = await apiLogin({ email, password });
        persist(data);
        return data;
    };

    const register = async (username, email, password, role = "student") => {
        const { data } = await apiRegister({ username, email, password, role });
        persist(data);
        return data;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("kanteen_user");
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
