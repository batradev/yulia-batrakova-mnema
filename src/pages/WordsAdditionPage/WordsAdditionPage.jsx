import React, { useState, useContext } from "react";
import { UserContext } from "../../context/UserProvider";
import axios from "axios";
import Button from "../../components/Button/Button";
import "./WordsAdditionPage.scss";
import { useParams, useNavigate } from "react-router-dom";

function WordsAdditionPage() {
  const { deckId } = useParams();
  const [words, setWords] = useState("");
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const wordsArray = [...new Set(words.split(/[,;\n]+/).map(w => w.trim()).filter(Boolean))];
  const handleSubmit = async () => {
    if (loading || !user) return;
    if (!wordsArray.length || wordsArray.length > 15) return setError("Enter 1–15 words or phrases.");
    setLoading(true);
    setError("");
    try {
      await axios.post(
        `${process.env.REACT_APP_API_BASE_URL}/api/users/${user.id}/decks/${deckId}/words`,
        {
          words: wordsArray,
          deck_id: deckId,
        },
        {
          withCredentials: true,
        }
      );

      navigate(`/decks/${deckId}/results`);
    } catch (error) {
      setError(error.response?.data?.error || "Please try again. Your words are still here.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="words-addition-page">
      <h1 className="words-addition-page__title">Add your words</h1>
      <p className="words-addition-page__instruction">
        Separate words or phrases with commas or new lines.
      </p>

      <textarea
        className="words-addition-page__textarea"
        aria-label="Words or phrases" disabled={loading} placeholder="river, a cup of tea, tomorrow"
        value={words}
        onChange={(e) => setWords(e.target.value)}
      />
      <p aria-live="polite">{wordsArray.length} / 15</p>
      {error && <p role="alert">{error}</p>}
      <Button loading={loading}
        text="Create cards"
        onClick={handleSubmit}
        className="words-addition-page__button"
      />
    </div>
  );
}

export default WordsAdditionPage;
