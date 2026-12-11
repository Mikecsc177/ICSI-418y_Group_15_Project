import { useState, useEffect } from "react";
import "./StudyTips.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// used if backend cant be reached (i wasnt able to connect)
const FALLBACK_TIPS = [
  { id: 1, category: 'focus', title: 'One task at a time', body: 'Pick a single assignment for each study session. Switching between subjects costs time every time you change.' },
  { id: 2, category: 'focus', title: 'Start with the hardest task', body: 'Focus on the toughest assignment while your energy is highest, usually early in the session.' },
  { id: 3, category: 'focus', title: 'Test yourself', body: 'Close your notes and try to recall what you just read. Retrieval practice works better than rereading.' },
  { id: 4, category: 'distractions', title: 'Silence your phone', body: 'Put your phone in another room or turn on Do Not Disturb. ' },
  { id: 5, category: 'distractions', title: 'Block distracting sites', body: 'Use a site blocker during study sessions so social media is not one click away.' },
  { id: 6, category: 'distractions', title: 'Set up a study spot', body: 'Study in the same quiet place each time, away from your bed and TV, so your brain associates that spot with work.' },
  { id: 7, category: 'breaks', title: 'Work in short bursts', body: 'Study for 25 minutes, then take a 5 minute break. The Study Timer break mode does this for you.' },
  { id: 8, category: 'breaks', title: 'Move during breaks', body: 'Stand up, stretch, or walk during breaks instead of scrolling on your phone.' },
  { id: 9, category: 'breaks', title: 'Keep water nearby', body: 'Dehydration can make it harder to concentrate. Refill your water during breaks.' },
  { id: 10, category: 'habits', title: 'Plan tomorrow tonight', body: 'Before bed, write down the two or three things you want to finish tomorrow.' },
  { id: 11, category: 'habits', title: 'Space out your review', body: 'Review material a day later, then a few days later. Spreading study out helps it stick.' },
  { id: 12, category: 'habits', title: 'Protect your sleep', body: 'Your brain stores memories while you sleep. An all nighter can cost more than it gains.' },
];

const label = (c) => c.charAt(0).toUpperCase() + c.slice(1);
const categoriesOf = (list) => [...new Set(list.map((t) => t.category))];

function randomFrom(list, excludeId) {
  const options = list.length > 1 ? list.filter((t) => t.id !== excludeId) : list;
  return options[Math.floor(Math.random() * options.length)];
}

export default function StudyTips() {
  const [tips, setTips] = useState(FALLBACK_TIPS);
  const [category, setCategory] = useState("all");
  const [featured, setFeatured] = useState(() => randomFrom(FALLBACK_TIPS));
  const [online, setOnline] = useState(false);

 
  useEffect(() => {
    fetch(`${API}/tips`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data.tips?.length) {
          setTips(data.tips);
          setFeatured(randomFrom(data.tips));
          setOnline(true);
        }
      })
      .catch(() => {});
  }, []);

  // Asks the backend for a random tip or picks one locally if offline
  async function nextTip() {
    if (online) {
      try {
        const res = await fetch(`${API}/tips/random`);
        if (res.ok) {
          const { tip } = await res.json();
          if (tip && tip.id !== featured.id) return setFeatured(tip);
        }
      } catch {
        /* fall through to local pick */
      }
    }
    setFeatured(randomFrom(tips, featured.id));
  }

  const categories = categoriesOf(tips);
  const visible = category === "all" ? tips : tips.filter((t) => t.category === category);

  return (
    <div className="tips">
      <h1 className="tips__title">Study Tips</h1>

      <section className="tips__featured" aria-live="polite">
        <h2>{featured.title}</h2>
        <p>{featured.body}</p>
        <button type="button" className="tips__next" onClick={nextTip}>
          Show another tip
        </button>
      </section>

      <div className="tips__filters" role="group" aria-label="Filter tips by category">
        {["all", ...categories].map((c) => (
          <button
            key={c}
            type="button"
            className={c === category ? "tips__filter is-active" : "tips__filter"}
            aria-pressed={c === category}
            onClick={() => setCategory(c)}
          >
            {label(c)}
          </button>
        ))}
      </div>

      <ul className="tips__list">
        {visible.map((t) => (
          <li key={t.id} className="tips__item">
            <span className="tips__category">{label(t.category)}</span>
            <h3>{t.title}</h3>
            <p>{t.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}