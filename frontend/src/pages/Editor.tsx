
import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";

import { cpp } from "@codemirror/lang-cpp";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import "../index.css"
import axios from "axios"
function Editor() {
    const SUBMISSION_URL = "http://localhost:3000/submission"
    const [code, setCode] = useState(`#include <iostream>
#include <vector>
using namespace std;

int main() {
    cout << "Hello World";
    return 0;
}`);

    // State 2: Selected programming language
    const [language, setLanguage] = useState("cpp");
    console.log("useState",language)

    // Language ke according syntax highlighting
    const getLanguageExtension = () => {
        switch (language) {
            case "cpp":
                return cpp();

            case "js":
                return javascript();

            case "python":
                return python();

            default:
                return cpp();
        }
    };
    async function handleSubmission() {
        try {
            const token = localStorage.getItem("token")
            if(!token){
                console.log("token missing!")
                return new Error("Oops, token is missing")
            }
            const response = await axios.post(SUBMISSION_URL, {
                code,
                language,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            console.log(response.data);
        } catch (error) {
            console.error("Submission failed:", error);
        }
    }

    return (
        <div className="w-full min-h-screen bg-black text-white">

            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-3 w-full h-screen">

                {/* LEFT SIDE - CODE EDITOR */}
                <div className="border border-[#27272a] rounded-xl overflow-hidden flex flex-col">

                    {/* Header */}
                    <div className="h-14 bg-[#111113] border-b border-[#27272a] flex items-center justify-between px-3">

                        {/* Language Tabs */}
                        <div className="flex items-center gap-2">

                            {["cpp", "js", "python"].map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => setLanguage(lang)}
                                    className={`px-3 py-2 rounded-lg text-sm transition ${language === lang
                                        ? "bg-black border border-[#333] text-white"
                                        : "text-gray-400 hover:text-white"
                                        }`}
                                >
                                    {lang}
                                </button>
                            ))}

                        </div>

                        {/* Editor Actions */}
                        <div className="flex items-center gap-2">

                            <button className="border border-gray-500 rounded-lg px-3 py-1.5 text-sm">
                                Spaces
                            </button>

                            <button className="bg-black border border-[#27272a] rounded-lg px-3 py-1.5 text-sm text-gray-400">
                                Format
                            </button>

                            <button className="bg-orange-400 hover:bg-orange-500 text-black font-semibold rounded-lg px-4 py-2 text-sm" onClick={handleSubmission}>
                                Submit
                            </button>

                        </div>
                    </div>

                    {/* Code Editor */}
                    <div className="flex-1 overflow-auto bg-black">

                        <CodeMirror
                            value={code}
                            height="100%"
                            theme="dark"
                            extensions={[getLanguageExtension()]}
                            onChange={(value) => setCode(value)}
                            basicSetup={{
                                lineNumbers: true,
                                foldGutter: true,
                                highlightActiveLine: true,
                                bracketMatching: true,
                                closeBrackets: true,
                                autocompletion: true,
                                tabSize: 4,
                            }}
                            className="text-[15px]"
                        />

                    </div>

                    {/* Footer */}
                    <div className="h-8 bg-[#111113] border-t border-[#27272a] flex items-center px-3 gap-5 text-xs text-gray-400">
                        <span>Ln 1, Col 1</span>
                        <span>Spaces: 4</span>
                    </div>

                </div>

                {/* RIGHT SIDE - OUTPUT */}
                <div className="border border-[#27272a] rounded-xl overflow-hidden flex flex-col">

                    {/* Output Header */}
                    <div className="h-14 bg-[#111113] border-b border-[#27272a] flex items-center justify-between px-3">

                        <span className="text-sm font-medium">
                            Output
                        </span>

                        <span className="text-xs text-gray-400">
                            Ready
                        </span>

                    </div>

                    {/* Output Content */}
                    <div className="flex-1 bg-black p-4">

                        <p className="text-sm text-gray-400 font-mono">
                            Press Submit to run your code.
                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Editor;
