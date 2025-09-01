



import React, { useEffect, useRef, useState } from "react";
import { EditorView } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { basicSetup } from "codemirror";
import { cpp } from "@codemirror/lang-cpp";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { html } from "@codemirror/lang-html";
import { oneDark } from "@codemirror/theme-one-dark";
import { dracula } from "@uiw/codemirror-theme-dracula";
import { solarizedLight } from "@uiw/codemirror-theme-solarized";
import { materialLight } from "@uiw/codemirror-theme-material";
import { ACTIONS } from "../Action.js";
import Client from "./Client";

const Editor = ({ socket, roomId, clients, copyRoomId, leaveRoom }) => {
    const editorRef = useRef(null);
    const editorViewRef = useRef(null);
    const [language, setLanguage] = useState("cpp");
    const [theme, setTheme] = useState("oneDark");

    // Function to get language extension
    const getLanguageExtension = () => {
        switch (language) {
            case "javascript":
                return javascript();
            case "python":
                return python();
            case "java":
                return java();
            case "cpp":
                return cpp();
            case "html":
                return html();
            default:
                return cpp();
        }
    };

    // Define themes
    const themeExtensions = {
        oneDark: oneDark,
        dracula: dracula,
        solarizedLight: solarizedLight,
        materialLight: materialLight,
    };

    // Initialize Editor (used in both language and theme effects)
    const initializeEditor = (code = "") => {
        if (!editorRef.current) return;

        if (editorViewRef.current) {
            editorViewRef.current.destroy();
        }

        const startState = EditorState.create({
            doc: code,
            extensions: [
                basicSetup,
                getLanguageExtension(),
                themeExtensions[theme] || oneDark,
                EditorView.updateListener.of((update) => {
                    if (update.docChanged) {
                        const newCode = update.state.doc.toString();
                        if (socket && socket.connected) {
                            socket.emit(ACTIONS.CODE_CHANGE, { roomId, code: newCode });
                        }
                    }
                }),
            ],
        });

        const view = new EditorView({
            state: startState,
            parent: editorRef.current,
        });

        editorViewRef.current = view;
    };

    // Effect to handle language change (resets code)
    useEffect(() => {
        initializeEditor("");
    }, [language]);

    // Effect to handle theme change (preserves code)
    useEffect(() => {
        if (!editorViewRef.current) return;

        const currentCode = editorViewRef.current.state.doc.toString();
        initializeEditor(currentCode);
    }, [theme]);

    // Effect to handle real-time code synchronization
    useEffect(() => {
        if (!socket) return;

        const handleCodeChange = ({ code }) => {
            if (editorViewRef.current && code !== editorViewRef.current.state.doc.toString()) {
                editorViewRef.current.dispatch({
                    changes: { from: 0, to: editorViewRef.current.state.doc.length, insert: code },
                });
            }
        };

        socket.on(ACTIONS.CODE_CHANGE, handleCodeChange);

        return () => {
            socket.off(ACTIONS.CODE_CHANGE, handleCodeChange);
        };
    }, [socket]);

    return (
        <div className="mainWrap">
            {/* Sidebar */}
            <div className="aside">
                <div className="asideInner">
                    <div className="logo">
                        <img className="logoImage" src="/code-sync.jpeg" alt="logo" />
                    </div>

                    <h3>Connected Users:</h3>

                    {/* Clients List */}
                    <div className="clientList">
                        {clients.map((client) => (
                            <div key={client.socketId} className="client">
                                <Client username={client.username} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Buttons */}
                <div className="sidebar-buttons">
                    <button className="btn copyBtn" onClick={copyRoomId}>
                        Copy ROOM ID
                    </button>
                    <button className="btn leaveBtn" onClick={leaveRoom}>
                        Leave
                    </button>
                </div>
            </div>

            {/* Editor Section */}
            <div className="editorWrap">
                {/* Language Selection */}
                <select
                    onChange={(e) => setLanguage(e.target.value)}
                    value={language}
                    className="select-dropdown"
                >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C/C++</option>
                    <option value="html">HTML</option>
                </select>

                {/* Theme Selection */}
                <select
                    onChange={(e) => setTheme(e.target.value)}
                    value={theme}
                    className="select-dropdown"
                >
                    <option value="oneDark">VS Code Dark (Default)</option>
                    <option value="dracula">Dracula (Purple Dark)</option>
                    <option value="solarizedLight">Solarized Light</option>
                    <option value="materialLight">Material Light</option>
                </select>

                {/* Editor Container */}
                <div ref={editorRef} className="editor-container"></div>
            </div>
        </div>
    );
};

export default Editor;
