
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    getQuestions,
    deleteQuestion
} from "./QuestionService";

import type { Question } from "./QuestionTypes";

import { Modal, Button } from "react-bootstrap";

import {
    getPresetQuestions,
    setPresetQuestions
} from "../play/GameService";

import type {
    PresetQuestionSelection
} from "../play/GameService";

function QuestionsPage() {
    // Read the game ID from the URL.
    // Example: /games/5/questions gives gameId = "5".
    const { gameId } = useParams<{ gameId: string }>();

    // Stores the questions belonging to this game.
    const [questions, setQuestions] = useState<Question[]>([]);

    // Tracks whether the questions are loading.
    const [loading, setLoading] = useState(true);

    // Stores API error messages.
    const [error, setError] = useState("");

    // Stores available and linked preset questions.
    const [presetSelection, setPresetSelection] =
        useState<PresetQuestionSelection | null>(null);

    // Stores the user's temporary selection inside the modal.
    const [selectedPresetIds, setSelectedPresetIds] =
        useState<number[]>([]);

    // Controls the preset question selection modal.
    const [showPresetModal, setShowPresetModal] =
        useState(false);

    // Tracks loading and saving operations.
    const [presetLoading, setPresetLoading] =
        useState(true);

    const [presetSaving, setPresetSaving] =
        useState(false);

    // Stores errors related to preset questions.
    const [presetError, setPresetError] =
        useState("");

    // Stores confirmation feedback after saving.
    const [presetSuccess, setPresetSuccess] =
        useState("");

    // Filters available preset questions in the modal.
    const [presetSearch, setPresetSearch] =
        useState("");

    const [presetCategory, setPresetCategory] =
        useState("");

    const [presetDifficulty, setPresetDifficulty] =
        useState("");


    // Loads questions again after an operation such as deletion.
    // This function can safely update loading/error state because
    // it is called from a user-triggered operation, not directly
    // from the initial useEffect.
    async function loadQuestions() {
        try {
            setLoading(true);
            setError("");

            // The API filters the questions using this game ID.
           const data = await getQuestions({
             gameId: gameId ?? ""
            });

            setQuestions(data);
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load questions."
            );
        } finally {
            setLoading(false);
        }
    }


    // Load questions when the page opens or gameId changes.
    useEffect(() => {
        let cancelled = false;

        async function loadInitialQuestions() {
            try {
               const data = await getQuestions({
                gameId: gameId ?? ""
            });

                // Only update state if the component is still mounted.
                if (!cancelled) {
                    setQuestions(data);
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load questions."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadInitialQuestions();

        // Prevent state updates if the component is removed
        // before the API request has completed.
        return () => {
            cancelled = true;
        };
    }, [gameId]);

    // Loads available and linked preset questions for the selected game.
    useEffect(() => {
        let cancelled = false;

        async function loadPresetQuestions() {
            try {
                const token = localStorage.getItem(
                    "codePursuitToken"
                );

                if (!token) {
                    throw new Error(
                        "You are not logged in."
                    );
                }

                const id = Number(gameId);

                if (!Number.isInteger(id) || id <= 0) {
                    throw new Error("Invalid game ID.");
                }

                const data = await getPresetQuestions(
                    token,
                    id
                );

                if (!cancelled) {
                    setPresetSelection(data);
                    setPresetError("");
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    setPresetError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load preset questions."
                    );
                }
            } finally {
                if (!cancelled) {
                    setPresetLoading(false);
                }
            }
        }

        loadPresetQuestions();

        return () => {
            cancelled = true;
        };
    }, [gameId]);


    // Deletes a question after confirmation.
    async function handleDelete(id: number) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this question?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await deleteQuestion(id);

            // Refresh the list after successful deletion.
            await loadQuestions();
        } catch (err: unknown) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete the question."
            );
        }
    }


    // Converts the numeric Difficulty enum into readable text.
    // Easy = 0, Medium = 1, Hard = 2.
    function getDifficultyName(difficulty: number) {
        const names = ["Easy", "Medium", "Hard"];

        return names[difficulty] ?? difficulty;
    }


    // Converts the numeric AnswerOption enum into a letter.
    // A = 0, B = 1, C = 2, D = 3.
    function getCorrectAnswer(correctAnswer: number) {
        const answers = ["A", "B", "C", "D"];

        return answers[correctAnswer] ?? correctAnswer;
    }

    // Opens the modal using the currently saved selection.
    function openPresetModal() {
        if (
            !presetSelection ||
            presetSelection.gameId !== Number(gameId)
        ) {
            return;
        }

        setSelectedPresetIds([
            ...presetSelection.selectedPresetQuestionIds
        ]);

        setPresetSearch("");
        setPresetCategory("");
        setPresetDifficulty("");

        setPresetError("");
        setPresetSuccess("");

        setShowPresetModal(true);
    }

    // Adds or removes a question from the temporary selection.
    function togglePresetQuestion(id: number) {
        setSelectedPresetIds(previous =>
            previous.includes(id)
                ? previous.filter(questionId => questionId !== id)
                : [...previous, id]
        );
    }

    // Closes the modal without saving temporary changes.
    function closePresetModal() {
        if (!presetSaving) {
            setShowPresetModal(false);
            setPresetError("");
        }
    }

    // Saves the selected preset-question relationships.
    async function handleSavePresetQuestions() {
        try {
            setPresetSaving(true);
            setPresetError("");
            setPresetSuccess("");

            const token = localStorage.getItem(
                "codePursuitToken"
            );

            if (!token) {
                throw new Error(
                    "You are not logged in. Please log in again."
                );
            }

            const id = Number(gameId);

            if (
                !Number.isInteger(id) ||
                id <= 0 ||
                presetSelection?.gameId !== id
            ) {
                throw new Error("Invalid game ID.");
            }

            await setPresetQuestions(
                token,
                id,
                selectedPresetIds
            );

            // Reload the persisted selection from the backend.
            const updatedSelection =
                await getPresetQuestions(token, id);

            setPresetSelection(updatedSelection);

            setShowPresetModal(false);

            setPresetSuccess(
                "Preset questions updated successfully."
            );
        } catch (err: unknown) {
            setPresetError(
                err instanceof Error
                    ? err.message
                    : "Unable to save preset questions."
            );
        } finally {
            setPresetSaving(false);
        }
    }

    // Only use preset questions belonging to the current game.
    const currentPresetSelection =
        presetSelection?.gameId === Number(gameId)
            ? presetSelection
            : null;

    // Creates the list of questions currently linked to this game.
    const linkedPresetQuestions =
        currentPresetSelection?.availableQuestions.filter(question =>
            currentPresetSelection.selectedPresetQuestionIds.includes(
                question.presetQuestionId
            )
        ) ?? [];

    // Available categories for filtering.
    const presetCategories = [
        "Java",
        "JavaScript",
        "HTML/CSS",
        "Python",
        "Game History",
        "C#"
    ];

    // Filters available questions without changing the saved selection.
    const filteredPresetQuestions =
        currentPresetSelection?.availableQuestions.filter(question => {

            const matchesSearch =
                question.questionText
                    .toLowerCase()
                    .includes(presetSearch.toLowerCase().trim());

            const matchesCategory =
                presetCategory === "" ||
                question.category === presetCategory;

            const matchesDifficulty =
                presetDifficulty === "" ||
                question.difficulty === Number(presetDifficulty);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesDifficulty
            );
        }) ?? [];

    // Selects every question matching the current filters.
    function selectAllFilteredQuestions() {
        setSelectedPresetIds(previous =>
            [...new Set([
                ...previous,
                ...filteredPresetQuestions.map(
                    question => question.presetQuestionId
                )
            ])]
        );
    }

    // Removes all questions matching the current filters.
    function deselectAllFilteredQuestions() {
        const filteredIds = new Set(
            filteredPresetQuestions.map(
                question => question.presetQuestionId
            )
        );

        setSelectedPresetIds(previous =>
            previous.filter(id => !filteredIds.has(id))
        );
    }


    return (
        <div className="py-3">

            {/* =====================================
                Page heading and introduction
                ===================================== */}

            <div className="mb-4">

                <h1>
                    Manage Questions
                </h1>

                <p className="text-muted">
                    View, create, edit and manage questions belonging
                    to this game, including linked preset questions.
                </p>

            </div>


            {/* =====================================
                Navigation and page actions
                ===================================== */}

            <div className="d-flex flex-wrap gap-2 mb-4">

                {/* Return to the My Games page. */}
                <Link
                    to="/games"
                    className="btn btn-secondary"
                >
                    Back to My Games
                </Link>

                {/* Open the form to create a new question. */}
                <Link
                    to={`/games/${gameId}/questions/create`}
                    className="btn btn-primary"
                >
                    Create Question
                </Link>

                {/* Opens the preset question selection modal. */}
                <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={openPresetModal}
                    disabled={
                        presetLoading ||
                        !currentPresetSelection ||
                        presetSaving
                    }
                >
                    Select Preset Questions
                </button>

            </div>


            {/* =====================================
                Error and loading feedback
                ===================================== */}

            {/* Display errors returned by the API. */}
            {error && (
                <div
                    className="alert alert-danger"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {/* Display a loading message while retrieving questions. */}
            {loading && (
                <p role="status">
                    Loading questions...
                </p>
            )}


            {/* =====================================
                Questions content
                ===================================== */}

            {!loading && !error && (
                <>

                    {questions.length === 0 ? (

                        /* Empty state when the game has no questions. */
                        <div className="alert alert-info">
                            No custom questions found for this game.
                            Select Create Question to add one.
                        </div>

                    ) : (

                        /* Responsive table containing the questions. */
                        <div className="card">

                            <div className="card-body">

                                <h2 className="h4 mb-3">
                                    Custom Questions
                                </h2>

                                <div className="table-responsive">

                                    <table className="table table-striped table-hover align-middle">

                                        <caption className="visually-hidden">
                                            Questions belonging to this game,
                                            including their category,
                                            difficulty and available actions.
                                        </caption>

                                        <thead className="table-light">

                                            <tr>
                                                <th scope="col">
                                                    Question
                                                </th>

                                                <th scope="col">
                                                    Category
                                                </th>

                                                <th scope="col">
                                                    Difficulty
                                                </th>

                                                <th scope="col">
                                                    Correct Answer
                                                </th>

                                                <th scope="col">
                                                    Actions
                                                </th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {questions.map(question => (

                                                <tr key={question.questionId}>

                                                    {/* Question text acts as the row heading. */}
                                                    <th scope="row">
                                                        {question.questionText}
                                                    </th>

                                                    <td>
                                                        {question.category}
                                                    </td>

                                                    <td>
                                                        {getDifficultyName(
                                                            question.difficulty
                                                        )}
                                                    </td>

                                                    <td>
                                                        {getCorrectAnswer(
                                                            question.correctAnswer
                                                        )}
                                                    </td>

                                                    <td>

                                   
                                                <div
                                                 className="d-flex flex-wrap gap-2"
                                                 role="group"
                                                aria-label={`Actions for question ${question.questionId}`}
                                                >
                                        {/* View question details */}
                                        <Link
                                        to={`/games/${gameId}/questions/${question.questionId}`}
                                        className="btn btn-info"
                                        >
                                            Details
                                         </Link>

                                        {/* Edit question */}
                                        <Link
                                        to={`/games/${gameId}/questions/${question.questionId}/edit`}
                                        className="btn btn-warning"
                                        >
                                        Edit
                                        </Link>

                                        {/* Delete question */}
                                       <button
                                       type="button"
                                       className="btn btn-danger"
                                       onClick={() => handleDelete(question.questionId)}
                                       >
                                       Delete
                                            </button>
                                        </div>


                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        </div>

                    )}

                </>
            )}

            {/* =====================================
                Linked preset questions
                ===================================== */}

            <section
                className="mt-4"
                aria-labelledby="linked-preset-heading"
            >
                <h2 id="linked-preset-heading" className="h4 mb-3">
                    Linked Preset Questions
                </h2>

                <p className="text-muted">
                    Preset questions can be reused across multiple
                    custom games without duplicating the original questions.
                </p>

                {presetSuccess && (
                    <div className="alert alert-success" role="status">
                        {presetSuccess}
                    </div>
                )}

                {presetError && !showPresetModal && (
                    <div className="alert alert-danger" role="alert">
                        {presetError}
                    </div>
                )}

                {presetLoading && (
                    <p role="status">
                        Loading preset questions...
                    </p>
                )}

                {!presetLoading && currentPresetSelection && (
                    linkedPresetQuestions.length === 0 ? (

                        <div className="alert alert-info">
                            No preset questions have been linked to this game.
                            Select Preset Questions to add some.
                        </div>

                    ) : (

                        <div className="card">
                            <div className="card-body">

                                <p role="status">
                                    {linkedPresetQuestions.length}
                                    {" linked preset questions"}
                                </p>

                                <div className="table-responsive">

                                    <table className="table table-striped table-hover align-middle">

                                        <caption className="visually-hidden">
                                            Preset questions linked to this custom game.
                                        </caption>

                                        <thead className="table-light">
                                            <tr>
                                                <th scope="col">Question</th>
                                                <th scope="col">Category</th>
                                                <th scope="col">Difficulty</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {linkedPresetQuestions.map(question => (
                                                <tr key={question.presetQuestionId}>

                                                    <th scope="row">
                                                        {question.questionText}
                                                    </th>

                                                    <td>
                                                        {question.category}
                                                    </td>

                                                    <td>
                                                        {getDifficultyName(
                                                            question.difficulty
                                                        )}
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>

                                </div>
                            </div>
                        </div>

                    )
                )}
            </section>

            {/* =====================================
                Preset question selection modal
                ===================================== */}

            <Modal
                show={showPresetModal}
                onHide={closePresetModal}
                size="xl"
                scrollable
                centered
                backdrop={presetSaving ? "static" : true}
                keyboard={!presetSaving}
                aria-labelledby="preset-modal-title"
            >
                <Modal.Header closeButton={!presetSaving}>

                    <Modal.Title id="preset-modal-title">
                        Select Preset Questions
                    </Modal.Title>

                </Modal.Header>

                <Modal.Body>

                    <p>
                        Select the preset questions you want to include
                        in this custom game. Removing a selection does
                        not delete the original preset question.
                    </p>

                    {presetError && (
                        <div className="alert alert-danger" role="alert">
                            {presetError}
                        </div>
                    )}

                    {/* Search and filtering controls. */}
                    <fieldset
                        className="mb-3"
                        disabled={presetSaving}
                    >
                        <legend className="h5">
                            Filter Preset Questions
                        </legend>

                        <div className="row g-3">

                            <div className="col-md-6">

                                <label
                                    htmlFor="preset-search"
                                    className="form-label"
                                >
                                    Search questions
                                </label>

                                <input
                                    id="preset-search"
                                    type="search"
                                    className="form-control"
                                    value={presetSearch}
                                    onChange={event =>
                                        setPresetSearch(event.target.value)
                                    }
                                    placeholder="Search question text..."
                                />

                            </div>

                            <div className="col-md-3">

                                <label
                                    htmlFor="preset-category"
                                    className="form-label"
                                >
                                    Category
                                </label>

                                <select
                                    id="preset-category"
                                    className="form-select"
                                    value={presetCategory}
                                    onChange={event =>
                                        setPresetCategory(event.target.value)
                                    }
                                >
                                    <option value="">
                                        All Categories
                                    </option>

                                    {presetCategories.map(category => (
                                        <option
                                            key={category}
                                            value={category}
                                        >
                                            {category}
                                        </option>
                                    ))}
                                </select>

                            </div>

                            <div className="col-md-3">

                                <label
                                    htmlFor="preset-difficulty"
                                    className="form-label"
                                >
                                    Difficulty
                                </label>

                                <select
                                    id="preset-difficulty"
                                    className="form-select"
                                    value={presetDifficulty}
                                    onChange={event =>
                                        setPresetDifficulty(event.target.value)
                                    }
                                >
                                    <option value="">All Difficulties</option>
                                    <option value="0">Easy</option>
                                    <option value="1">Medium</option>
                                    <option value="2">Hard</option>
                                </select>

                            </div>

                        </div>

                    </fieldset>

                    {/* Selection controls and feedback. */}
                    <div className="d-flex flex-wrap gap-2 mb-3">

                        <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={selectAllFilteredQuestions}
                            disabled={
                                presetSaving ||
                                filteredPresetQuestions.length === 0
                            }
                        >
                            Select All Filtered
                        </Button>

                        <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={deselectAllFilteredQuestions}
                            disabled={
                                presetSaving ||
                                filteredPresetQuestions.length === 0
                            }
                        >
                            Deselect All Filtered
                        </Button>

                        <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => setSelectedPresetIds([])}
                            disabled={
                                presetSaving ||
                                selectedPresetIds.length === 0
                            }
                        >
                            Clear Selection
                        </Button>

                    </div>

                    <p role="status" aria-live="polite">
                        <strong>
                            {selectedPresetIds.length} questions selected.
                        </strong>
                        {" "}
                        Showing {filteredPresetQuestions.length} available questions.
                    </p>

                    {filteredPresetQuestions.length === 0 ? (

                        <div className="alert alert-info">
                            No preset questions match the selected filters.
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-striped align-middle">

                                <caption className="visually-hidden">
                                    Available preset questions with selection controls.
                                </caption>

                                <thead className="table-light">
                                    <tr>
                                        <th scope="col">Select</th>
                                        <th scope="col">Question</th>
                                        <th scope="col">Category</th>
                                        <th scope="col">Difficulty</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredPresetQuestions.map(question => (

                                        <tr key={question.presetQuestionId}>

                                            <td>
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={
                                                        selectedPresetIds.includes(
                                                            question.presetQuestionId
                                                        )
                                                    }
                                                    onChange={() =>
                                                        togglePresetQuestion(
                                                            question.presetQuestionId
                                                        )
                                                    }
                                                    disabled={presetSaving}
                                                    aria-label={
                                                        `Select question: ${question.questionText}`
                                                    }
                                                />
                                            </td>

                                            <th scope="row">
                                                {question.questionText}
                                            </th>

                                            <td>
                                                {question.category}
                                            </td>

                                            <td>
                                                {getDifficultyName(
                                                    question.difficulty
                                                )}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </Modal.Body>

                <Modal.Footer>

                    <Button
                        variant="secondary"
                        onClick={closePresetModal}
                        disabled={presetSaving}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="primary"
                        onClick={handleSavePresetQuestions}
                        disabled={
                            presetSaving ||
                            !currentPresetSelection
                        }
                    >
                        {presetSaving
                            ? "Saving..."
                            : "Save Selection"}
                    </Button>

                </Modal.Footer>

            </Modal>

        </div>
    );
}

export default QuestionsPage;
