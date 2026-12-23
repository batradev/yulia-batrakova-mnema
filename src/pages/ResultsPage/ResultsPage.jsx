import React, { useState, useEffect, useContext } from "react";
import { UserContext } from "../../context/UserProvider";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import "./ResultsPage.scss";

function ResultsPage() {
  const [results, setResults] = useState(null);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const url = user && `${process.env.REACT_APP_API_BASE_URL}/api/users/${user.id}/decks/${deckId}/words`;
  const visuals = `/decks/${deckId}/visuals`;

  useEffect(() => {
    if (!url) return;
    let active = true;
    setResults(null);
    setError("");
    setSelected([]);
    axios.get(url, { params: { type: "results" }, withCredentials: true })
      .then(({ data }) => {
        if (!active) return;
        setResults(data);
        setSelected(data.filter(card => !card.image_path).slice(0, 5).map(card => card.id));
      })
      .catch(() => { if (active) setError("We couldn't load your cards. Refresh to try again."); });
    return () => { active = false; };
  }, [url]);

  const generate = async () => {
    if (!selected.length || busy) return;
    setBusy(true);
    setError("");
    try {
      await axios.post(url + "/generate-images", { words: selected.map(id => ({ id })) }, { withCredentials: true });
      navigate(visuals);
    } catch (err) {
      setError(err.response?.data?.error || "Please try again. Saved images will be reused.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="results-page">
      <h1>My cards</h1>
      {error && <p role="alert">{error}</p>}
      {!results && !error && <p role="status">Loading cards…</p>}
      {results?.length === 0 && <Link to={`/decks/${deckId}/words-addition`}>Add your first word</Link>}
      {results?.length > 0 && <>
        <p>Choose up to five memory cues to illustrate. You can study any card without a picture.</p>
        <div className="results-page__actions">
          <strong aria-live="polite">{selected.length} of 5 selected</strong>
          <button className="button" type="button" onClick={generate} disabled={!selected.length || busy}>
            {busy ? "Illustrating…" : selected.length === 1 ? "Create 1 picture" : "Create pictures"}
          </button>
          {!busy && <Link to={visuals}>Study cards</Link>}
        </div>
        <div className="results-page__list">
          {results.map(card => {
            const on = selected.includes(card.id);
            return <label key={card.id} className={on ? "picked" : ""}>
              {card.image_path ? <img src={card.image_path} alt="Illustrated" /> :
                <input type="checkbox" checked={on} aria-label={card.word}
                  disabled={busy || (!on && selected.length >= 5)}
                  onChange={() => setSelected(current => on ? current.filter(id => id !== card.id) : [...current, card.id])} />}
              <span><strong>{card.word} → {card.translation}</strong>{card.mnemonic_desc}</span>
            </label>;
          })}
        </div>
      </>}
    </section>
  );
}

export default ResultsPage;
