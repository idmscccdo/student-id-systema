    // App.js
    import { BrowserRouter, Routes, Route } from "react-router-dom";
    import Hero from "./pages/Hero";
    import Login from "./pages/Login";
    import MainLayout from "./layouts/MainLayout";
    import Dashboard from "./pages/Dashboard";
    import Students from "./pages/Students";
    import Templates from "./pages/Templates";
    import Settings from "./pages/Settings";
    import { AuthProvider } from "./contexts/AuthContext";
    import RequireAuth from "./components/RequireAuth";

    function App() {
        return (
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<Hero />} />
                        <Route path="/login" element={<Login />} />

                        <Route
                            path="/dashboard"
                            element={
                                <RequireAuth>
                                    <MainLayout />
                                </RequireAuth>
                            }
                        >
                            <Route index element={<Dashboard />} />
                            <Route path="students" element={<Students />} />
                            <Route path="templates" element={<Templates />} />
                            <Route path="settings" element={<Settings />} />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        );
    }

    export default App;