
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Signup() {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSignup(e) {
        e.preventDefault();
        setError("");

        try {
            await signup(username, password);
            navigate("/signin");
        } catch (error) {
            setError(
                error.response?.data?.error || "Signup failed"
            );
        }
    }

    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
            <form
                onSubmit={handleSignup}
                className="w-full max-w-md bg-[#111113] border border-[#27272a] p-8 rounded-xl space-y-5"
            >
                <h1 className="text-3xl font-bold">Create Account</h1>

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-black border border-[#27272a] rounded-lg p-3 outline-none"
                />

                <input
                    type="password"
                    placeholder="Password (8+ characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black border border-[#27272a] rounded-lg p-3 outline-none"
                />

                {error && (
                    <p className="text-red-400 text-sm">{error}</p>
                )}

                <button
                    type="submit"
                    className="w-full bg-orange-400 text-black font-semibold p-3 rounded-lg"
                >
                    Sign Up
                </button>

                <p className="text-gray-400 text-sm text-center">
                    Already have an account?{" "}
                    <Link to="/signin" className="text-orange-400">
                        Sign In
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Signup;
