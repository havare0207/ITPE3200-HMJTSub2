import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./shared/Layout";
import HomePage from "./home/HomePage";
import PlayPage from "./play/PlayPage";
import CategoriesPage from "./categories/CategoriesPage";
import PrivacyPage from "./privacy/PrivacyPage";

import LoginPage from "./auth/LoginPage";
import RegisterPage from "./auth/RegisterPage";

import ExploreQuestionsPage from "./questions/ExploreQuestionsPage";
import QuestionsPage from "./questions/QuestionsPage";
import QuestionForm from "./questions/QuestionForm";
import QuestionDetails from "./questions/QuestionDetails";

import MyGamesPage from "./games/MyGamesPage";
import NotesPage from "./notes/NotesPage";
import NoteForm from "./notes/NoteForm";
import ProtectedRoute from "./auth/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Shared layout: navigation and footer */}
                <Route element={<Layout />}>

                    {/* Home page */}
                    <Route
                        path="/"
                        element={<HomePage />}
                    />

                    {/* Play game */}
                    <Route
                        path="/play"
                        element={<PlayPage />}
                    />

                    {/* Categories page */}
                    <Route
                        path="/categories"
                        element={<CategoriesPage />}
                    />

                    {/* Privacy page */}
                    <Route
                        path="/privacy"
                        element={<PrivacyPage />}
                    />

                    {/* Log in page */}
                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />

                    {/* Registration page */}
                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    {/* Explore all questions */}
                    <Route
                        path="/explore-questions"
                        element={
                            <ProtectedRoute>
                                <ExploreQuestionsPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Manage questions for a selected game */}
                    <Route
                        path="/games/:gameId/questions"
                        element={<QuestionsPage />}
                    />

                    {/* Create a question */}
                    <Route
                        path="/games/:gameId/questions/create"
                        element={<QuestionForm />}
                    />

                    {/* View question details */}
                    <Route
                        path="/games/:gameId/questions/:id"
                        element={<QuestionDetails />}
                    />

                    {/* Edit a question */}
                    <Route
                        path="/games/:gameId/questions/:id/edit"
                        element={<QuestionForm />}
                    />

                    {/* My games page */}
                    <Route
                        path="/games"
                        element={
                            <ProtectedRoute>
                                <MyGamesPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Explore notes - login required */}
                    <Route
                        path="/notes"
                        element={
                            <ProtectedRoute>
                                <NotesPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Create note - login required */}
                    <Route
                        path="/notes/create"
                        element={
                            <ProtectedRoute>
                                <NoteForm />
                            </ProtectedRoute>
                        }
                    />
                    {/* Edit note - login required */}
                    <Route
                        path="/notes/:id/edit"
                        element={
                            <ProtectedRoute>
                                <NoteForm />
                            </ProtectedRoute>
                        }
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;

