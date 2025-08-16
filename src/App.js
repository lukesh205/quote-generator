import React, { useEffect, useState } from "react";
import "./App.css";

export default function App() {
  const [quote, setQuote] = useState("");
  const [author, setAuthor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchFromDummyJson() {
    // https://dummyjson.com/quotes/random -> { id, quote, author }
    const res = await fetch("https://dummyjson.com/quotes/random");
    if (!res.ok) throw new Error(`DummyJSON HTTP ${res.status}`);
    const data = await res.json();
    const text = data.quote;
    const by = data.author;
    if (!text) throw new Error("DummyJSON returned no quote");
    return { text, by };
  }

  async function fetchFromTypeFit() {
    // https://type.fit/api/quotes -> [ { text, author }, ... ]
    const res = await fetch("https://type.fit/api/quotes");
    if (!res.ok) throw new Error(`Type.fit HTTP ${res.status}`);
    const arr = await res.json();
    if (!Array.isArray(arr) || arr.length === 0)
      throw new Error("Type.fit returned empty list");
    const q = arr[Math.floor(Math.random() * arr.length)];
    return { text: q.text || "", by: q.author || "Unknown" };
  }

  const fetchQuote = async () => {
    setLoading(true);
    setError("");
    try {
      const { text, by } = await fetchFromDummyJson();
      setQuote(text);
      setAuthor(by || "Unknown");
    } catch (e1) {
      // fallback if primary fails (network/CORS/rate-limit)
      try {
        const { text, by } = await fetchFromTypeFit();
        setQuote(text);
        setAuthor(by);
      } catch (e2) {
        setQuote("");
        setAuthor("");
        setError(`Couldn’t load a quote (${e1.message}; ${e2.message}).`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  return (
    <div className="App">
      <h1>Random Quote Generator</h1>

      <div className="quote-box">
        {loading ? (
          <p className="quote-text">Loading…</p>
        ) : error ? (
          <p className="quote-text">{error}</p>
        ) : quote ? (
          <>
            <p className="quote-text">“{quote}”</p>
            <p className="quote-author">— {author}</p>
          </>
        ) : (
          <p className="quote-text">Click the button for a quote</p>
        )}
      </div>

      <button className="new-quote-button" onClick={fetchQuote} disabled={loading}>
        {loading ? "Fetching…" : "New Quote"}
      </button>
    </div>
  );
}
