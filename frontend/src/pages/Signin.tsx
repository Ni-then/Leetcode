
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Signin() {
    const { signin } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSignin(e) {
        e.preventDefault();
        setError("");

        try {
            await signin(username, password);
            navigate("/editor");
        } catch (error) {
            setError(
                error.response?.data?.error || "Signin failed"
            );
        }
    }

    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
            <form
                onSubmit={handleSignin}
                className="w-full max-w-md bg-[#111113] border border-[#27272a] p-8 rounded-xl space-y-5"
            >
                <h1 className="text-3xl font-bold">Welcome Back</h1>

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-black border border-[#27272a] rounded-lg p-3 outline-none"
                />

                <input
                    type="password"
                    placeholder="Password"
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
                    Sign In
                </button>

                <p className="text-gray-400 text-sm text-center">
                    Don't have an account?{" "}
                    <Link to="/signup" className="text-orange-400">
                        Sign Up
                    </Link>
                </p>
            </form>
        </div>
    );
}

export default Signin;
