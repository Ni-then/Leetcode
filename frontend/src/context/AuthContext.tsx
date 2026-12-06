
import { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

const API_URL = "http://localhost:3000";

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        localStorage.getItem("token")
    );

    async function signup(username, password) {
        const response = await axios.post(`${API_URL}/signup`, {
            username,
            password,
        });

        return response.data;
    }

    async function signin(username, password) {
        const response = await axios.post(`${API_URL}/signin`, {
            username,
            password,
        });

        const receivedToken = response.data.token;

        localStorage.setItem("token", receivedToken);
        setToken(receivedToken);

        return response.data;
    }

    function logout() {
        localStorage.removeItem("token");
        setToken(null);
    }
    return (
        <AuthContext.Provider
            value={{
                token,
                isAuthenticated: Boolean(token),
                signup,
                signin,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
