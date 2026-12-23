import React, { useState, useEffect, useContext } from "react";
import { UserContext } from "../../context/UserProvider";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import "./VisualsPage.scss";

function VisualsPage() {
  const [cards, setCards] = useState(null);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const { deckId } = useParams();
  const { user } = useContext(UserContext);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setCards(null);
    setError(false);
    setIndex(0);
    setRevealed(false);
    axios.get(`${process.env.REACT_APP_API_BASE_URL}/api/users/${user.id}/decks/${deckId}/words`, {
      params: { type: "visuals" }, withCredentials: true,
    }).then(({data}) => { if (active) setCards(data); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [user, deckId]);

  const move = next => {
    setIndex(next);
    setRevealed(false);
  };
  const card = cards?.[index];
  const last = card && index === cards.length - 1;
  return (
    <section className="visuals-page">
      {error && <p role="alert">Couldn’t load this deck. Refresh to try again.</p>}
      {!cards && !error && <p role="status">Loading your deck…</p>}
      {cards?.length === 0 && <p>This deck is empty.</p>}
      {card && <>
        <div className="visuals-page__progress">
          <span aria-live="polite">Card {index + 1} of {cards.length}</span>
          <progress max={cards.length} value={index + 1} aria-label="Deck progress" />
        </div>
        <article>
          {card.image_path && <img src={card.image_path} alt="Memory cue" />}
          <h1>{card.word}</h1>
          <div aria-live="polite">
            {revealed ? <><h2>{card.translation}</h2><p>{card.mnemonic_desc}</p></> :
              <p>Can you recall the translation?</p>}
          </div>
          <div className="visuals-page__actions">
            <button disabled={!index} onClick={() => move(index - 1)}>Previous</button>
            {!revealed ? <button onClick={() => setRevealed(true)}>Show answer</button> :
              <button onClick={() => move(last ? 0 : index + 1)}>{last ? "Start again" : "Next card"}</button>}
          </div>
        </article>
      </>}
      <nav aria-label="Deck">
        <Link to="/dashboard">My decks</Link>
        <Link to={`/decks/${deckId}/words-addition`}>Add words</Link>
        {!!cards?.length && <Link to={`/decks/${deckId}/results`}>All cards & pictures</Link>}
      </nav>
    </section>
  );
}

export default VisualsPage;
