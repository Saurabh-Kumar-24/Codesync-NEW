// import React, { useState, useRef, useEffect } from "react";
// import toast from "react-hot-toast";
// import { useNavigate, useParams, useLocation, Navigate } from "react-router-dom";
// import Client from "../components/Client";
// import Editor from "../components/Editor";
// import { ACTIONS } from "../Action.js";
// import { initSocket } from "../socket";

// const EditorPage = () => {
//     const socketRef = useRef(null);
//     const location = useLocation();
//     const { roomId } = useParams();
//     const reactNavigator = useNavigate();
//     const username = location.state?.username || "Guest";
//     const [clients, setClients] = useState([]);

//     useEffect(() => {
//         const init = async () => {
//             try {
//                 socketRef.current = initSocket();

//                 socketRef.current.on("connect_error", handleErrors);
//                 socketRef.current.on("connect_failed", handleErrors);

//                 function handleErrors(err) {
//                     console.error("Socket connection error:", err);
//                     toast.error("Socket connection failed, try again later.");
//                     reactNavigator("/");
//                 }

//                 if (roomId && username) {
//                     socketRef.current.emit(ACTIONS.JOIN, { roomId, username });

//                     // ✅ Update connected users list when someone joins
//                     socketRef.current.on(ACTIONS.JOINED, ({ clients, username }) => {
//                         setClients(clients);
//                         toast.success(`${username} joined the room.`);
//                     });

//                     // ✅ Handle user leaving and update UI without reload
//                     socketRef.current.on(ACTIONS.DISCONNECTED, ({ socketId, username }) => {
//                         toast.error(`${username} left the room.`);
//                         setClients((prevClients) =>
//                             prevClients.filter((client) => client.socketId !== socketId)
//                         );
//                     });
//                 }
//             } catch (err) {
//                 console.error("Error initializing socket:", err);
//             }
//         };

//         init();

//         return () => {
//             if (socketRef.current) {
//                 socketRef.current.disconnect();
//             }
//         };
//     }, [roomId, username]);

//     const copyRoomId = async () => {
//         try {
//             await navigator.clipboard.writeText(roomId);
//             toast.success("Room ID copied to clipboard!");
//         } catch (err) {
//             toast.error("Failed to copy Room ID.");
//         }
//     };

//     const leaveRoom = () => {
//         socketRef.current.emit(ACTIONS.LEAVE, { roomId, username });
//         socketRef.current.disconnect();
//         reactNavigator("/");
//     };

//     if (!location.state) {
//         return <Navigate to="/" />;
//     }

//     return (
//         <div className="mainWrap">
//             {/* Sidebar */}
//             <div className="aside">
//                 <div className="asideInner">
//                     {/* ✅ Logo Section */}
//                     <div className="logo">
//                         <img className="logoImage" src="/code-sync.jpeg" alt="logo" />
//                     </div>

//                     <h3>Connected Users:</h3>

//                     {/* ✅ Clients List */}
//                     <div className="clientList">
//                         {clients.map((client) => (
//                             <div key={client.socketId} className="client">
//                                 <Client username={client.username} />
//                             </div>
//                         ))}
//                     </div>
//                 </div>

//                 {/* ✅ Buttons */}
//                 <div className="sidebar-buttons">
//                     <button className="btn copyBtn" onClick={copyRoomId}>
//                         Copy ROOM ID
//                     </button>
//                     <button className="btn leaveBtn" onClick={leaveRoom}>
//                         Leave
//                     </button>
//                 </div>
//             </div>

//             {/* Editor Section */}
//             <div className="editorWrap">
//                 <Editor />
//             </div>
//         </div>
//     );
// };

// export default EditorPage;


import React, { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams, useLocation, Navigate } from "react-router-dom";
import Client from "../components/Client";
import Editor from "../components/Editor";
import { ACTIONS } from "../Action.js";
import { initSocket } from "../socket";

const EditorPage = () => {
    const socketRef = useRef(null);
    const location = useLocation();
    const { roomId } = useParams();
    const reactNavigator = useNavigate();
    const username = location.state?.username || "Guest";
    const [clients, setClients] = useState([]);

    useEffect(() => {
        const init = async () => {
            try {
                socketRef.current = initSocket();

                socketRef.current.on("connect_error", handleErrors);
                socketRef.current.on("connect_failed", handleErrors);

                function handleErrors(err) {
                    console.error("Socket connection error:", err);
                    toast.error("Socket connection failed, try again later.");
                    reactNavigator("/");
                }

                if (roomId && username) {
                    socketRef.current.emit(ACTIONS.JOIN, { roomId, username });

                    socketRef.current.on(ACTIONS.JOINED, ({ clients, username }) => {
                        setClients(clients);
                        toast.success(`${username} joined the room.`);
                    });

                    socketRef.current.on(ACTIONS.DISCONNECTED, ({ socketId, username }) => {
                        toast.error(`${username} left the room.`);
                        setClients((prevClients) =>
                            prevClients.filter((client) => client.socketId !== socketId)
                        );
                    });
                }
            } catch (err) {
                console.error("Error initializing socket:", err);
            }
        };

        init();

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [roomId, username]);

    const copyRoomId = async () => {
        try {
            await navigator.clipboard.writeText(roomId);
            toast.success("Room ID copied to clipboard!");
        } catch (err) {
            toast.error("Failed to copy Room ID.");
        }
    };

    const leaveRoom = () => {
        socketRef.current.emit(ACTIONS.LEAVE, { roomId, username });
        socketRef.current.disconnect();
        reactNavigator("/");
    };

    if (!location.state) {
        return <Navigate to="/" />;
    }

    return (
        <Editor
            socket={socketRef.current}
            roomId={roomId}
            clients={clients}
            copyRoomId={copyRoomId}
            leaveRoom={leaveRoom}
        />
    );
};

export default EditorPage;