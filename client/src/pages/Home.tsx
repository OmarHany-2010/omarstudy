import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpenText,
  Check,
  ChevronRight,
  GraduationCap,
  Menu,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { questionBank } from "@/data/questions";

type Item = {
  id: number;
  skill: string;
  passage: string;
  prompt: string;
  correct: string;
  choices: { letter: string; text: string; why: string }[];
  note: string;
};

const bank = questionBank as Item[];
const skills = [...new Set(bank.map((question) => question.skill))];
const categories = ["All skills", ...skills];

type Saved = {
  seen: number[];
  correct: number;
  answers: Record<number, string>;
};

const empty: Saved = { seen: [], correct: 0, answers: {} };
const STORAGE_KEY = "omar-study-progress-v2";

function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

export default function Home() {
  const [saved, setSaved] = useState<Saved>(empty);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState("All skills");
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setSaved(loadSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved, ready]);

  const items = filter === "All skills" ? bank : bank.filter((question) => question.skill === filter);
  const currentIndex = items.length ? idx % items.length : 0;
  const item = items[currentIndex] ?? bank[0];
  const accuracy = saved.seen.length ? Math.round((100 * saved.correct) / saved.seen.length) : null;
  const questionProgress = items.length ? Math.round((100 * (currentIndex + 1)) / items.length) : 0;

  function select(letter: string) {
    if (answer || !item) return;
    setAnswer(letter);
    const key = bank.indexOf(item);
    setSaved((current) => {
      const seen = current.seen.includes(key) ? current.seen : [...current.seen, key];
      const answers = { ...current.answers, [key]: letter };
      const correct = seen.reduce((total, questionIndex) => total + (answers[questionIndex] === bank[questionIndex].correct ? 1 : 0), 0);
      return { seen, answers, correct };
    });
  }

  function changeFilter(category: string) {
    setFilter(category);
    setIdx(0);
    setAnswer(null);
    setMenuOpen(false);
  }

  function next() {
    if (!items.length) return;
    setIdx((currentIndex + 1) % items.length);
    setAnswer(null);
  }

  function reset() {
    setSaved(empty);
    setAnswer(null);
    setIdx(0);
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Omar Study home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><BookOpenText size={20} /></span>
          <span className="brand-copy">
            <strong>omar<span>study</span></strong>
            <small>SAT READING &amp; WRITING</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>

        <nav className={"topnav" + (menuOpen ? " topnav-open" : "")} aria-label="Main navigation">
          <a className="nav-link" href="#practice" onClick={() => setMenuOpen(false)}>Practice</a>
          <a className="nav-link" href="#skills" onClick={() => setMenuOpen(false)}>Skill map</a>
          <a className="nav-link" href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a className="topnav-cta" href="#practice" onClick={() => setMenuOpen(false)}>
            Start practicing <ArrowRight size={15} />
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero-band">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A CLEARER WAY TO PREPARE</div>
            <h1>Make every answer <em>make sense.</em></h1>
            <p className="hero-description">
              Build SAT Reading &amp; Writing confidence one question at a time.
              Practice a skill, understand the reasoning, and keep track of your progress.
            </p>
            <a href="#practice" className="primary-button">
              Explore the practice room <ArrowRight size={17} />
            </a>
            <div className="hero-footnote">
              <span><Check size={14} /> {bank.length.toLocaleString()} practice questions</span>
              <span><Check size={14} /> {skills.length} skill areas</span>
              <span><Check size={14} /> No sign-up required</span>
            </div>
          </div>

          <div className="hero-aside">
            <div className="snapshot-card">
              <div className="snapshot-top">
                <span className="snapshot-label">YOUR PRACTICE SNAPSHOT</span>
                <span className="snapshot-icon"><BarChart3 size={17} /></span>
              </div>
              <div className="snapshot-stats">
                <div className="snapshot-stat">
                  <span>QUESTIONS TRIED</span>
                  <strong>{saved.seen.length}</strong>
                </div>
                <div className="snapshot-stat">
                  <span>ACCURACY</span>
                  <strong>{accuracy === null ? "—" : accuracy + "%"}</strong>
                </div>
              </div>
              <div className="snapshot-progress-label">
                <span>Progress in this browser</span>
                <span>{saved.seen.length ? Math.round((100 * saved.seen.length) / bank.length) + "%" : "Not started"}</span>
              </div>
              <div className="snapshot-meter">
                <span style={{ width: (saved.seen.length ? Math.min(100, (100 * saved.seen.length) / bank.length) : 0) + "%" }} />
              </div>
              <div className="snapshot-bottom">
                <span><Target size={15} /> {skills.length} focused skill areas</span>
                <a href="#practice">Continue <ChevronRight size={15} /></a>
              </div>
            </div>
            <div className="snapshot-note"><Sparkles size={15} /> Small steps. Clear reasoning. Real progress.</div>
          </div>
        </section>

        <section className="practice-section" id="practice">
          <div className="section-heading-row">
            <div>
              <div className="section-label">THE PRACTICE CENTER</div>
              <h2>Choose a skill. Build the instinct.</h2>
              <p>Work through a question, then learn why every answer choice works—or doesn’t.</p>
            </div>
            <div className="bank-summary">
              <BookOpenText size={17} />
              <span><strong>{bank.length.toLocaleString()}</strong><small>questions in the bank</small></span>
            </div>
          </div>

          <div className="practice-workspace">
            <aside className="skill-sidebar" aria-label="Filter questions by skill">
              <div className="sidebar-heading">
                <span className="sidebar-icon"><Target size={16} /></span>
                <div><strong>Browse by skill</strong><small>Choose a focus area</small></div>
              </div>
              <div className="skill-list">
                {categories.map((category, index) => {
                  const count = category === "All skills" ? bank.length : bank.filter((question) => question.skill === category).length;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => changeFilter(category)}
                      className={"skill-option" + (filter === category ? " skill-option-active" : "")}
                      aria-pressed={filter === category}
                    >
                      <span className="skill-index">{category === "All skills" ? "ALL" : String(index).padStart(2, "0")}</span>
                      <span className="skill-option-name">{category}</span>
                      <span className="category-count">{count}</span>
                    </button>
                  );
                })}
              </div>
              <div className="sidebar-tip">
                <span className="tip-icon"><Sparkles size={15} /></span>
                <div><strong>Quick tip</strong><p>Before choosing, find the exact words in the passage that support your answer.</p></div>
              </div>
            </aside>

            <div className="practice-main">
              <div className="practice-progress-row">
                <div>
                  <span className="section-label">QUESTION {currentIndex + 1} OF {items.length}</span>
                  <span className="practice-context">{filter === "All skills" ? "All skill areas" : filter}</span>
                </div>
                <div className="question-progress-track" aria-label={"Question " + (currentIndex + 1) + " of " + items.length}>
                  <span style={{ width: questionProgress + "%" }} />
                </div>
              </div>

              {item && (
                <div className="question-layout">
                  <article className="passage-card">
                    <div className="panel-overline"><span>01</span> READ THE PASSAGE</div>
                    <div className="passage-text">{item.passage}</div>
                    <div className="passage-footer">
                      <span><BookOpenText size={14} /> Take a moment with the text</span>
                      <span>PASSAGE</span>
                    </div>
                  </article>

                  <article className="question-card">
                    <div className="question-meta">
                      <span className="category-tag">{item.skill}</span>
                      <span className="question-number">QUESTION {item.id}</span>
                    </div>
                    <h3>{item.prompt}</h3>
                    <div className="choices" role="radiogroup" aria-label="Answer choices">
                      {item.choices.map((choice) => {
                        const isCorrect = choice.letter === item.correct;
                        const isSelected = answer === choice.letter;
                        const stateClass = answer
                          ? (isCorrect ? " choice-correct" : isSelected ? " choice-wrong" : " choice-dimmed")
                          : "";
                        return (
                          <button
                            key={choice.letter}
                            type="button"
                            disabled={!!answer}
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => select(choice.letter)}
                            className={"choice" + stateClass}
                          >
                            <span className="choice-letter">{choice.letter}</span>
                            <span className="choice-copy">{choice.text}</span>
                            {answer && isCorrect && <Check className="choice-status" size={17} />}
                            {answer && isSelected && !isCorrect && <X className="choice-status" size={17} />}
                          </button>
                        );
                      })}
                    </div>

                    {answer ? (
                      <div className={"feedback-banner " + (answer === item.correct ? "feedback-good" : "feedback-retry")}>
                        <strong>{answer === item.correct ? "You found the supported answer." : "Not quite. Let’s unpack the reasoning."}</strong>
                        <p>Review each explanation below, then move on when you’re ready.</p>
                      </div>
                    ) : (
                      <div className="question-hint"><span /> Choose the answer best supported by the text.</div>
                    )}

                    <div className="question-actions">
                      <span>{currentIndex + 1} / {items.length}</span>
                      <button className="next-button" type="button" onClick={next}>
                        Next question <ArrowRight size={15} />
                      </button>
                    </div>
                  </article>
                </div>
              )}

              {answer && item && (
                <section className="explanation-panel" aria-live="polite">
                  <div className="explanation-header">
                    <div className="explanation-title">
                      <span className="explanation-icon"><Sparkles size={17} /></span>
                      <div><span className="section-label">ANSWER BREAKDOWN</span><h3>Understand the reasoning</h3></div>
                    </div>
                    <span className="explanation-badge">{answer === item.correct ? "CORRECT ANSWER FOUND" : "LEARN FROM THIS ONE"}</span>
                  </div>
                  <div className="strategy-box">
                    <strong>Strategy to remember</strong>
                    <p>{item.note}</p>
                  </div>
                  <div className="explanation-list">
                    {item.choices.map((choice) => (
                      <div className="explanation-row" key={choice.letter}>
                        <span className={choice.letter === item.correct ? "letter-correct" : "explanation-letter"}>
                          {choice.letter === item.correct ? <Check size={13} /> : choice.letter}
                        </span>
                        <div>
                          <strong>{choice.letter === item.correct ? "Correct answer" : "Choice " + choice.letter}</strong>
                          <p>{choice.why}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          <section className="skill-map" id="skills">
            <div className="skill-map-heading">
              <div><div className="section-label">YOUR LEARNING ROADMAP</div><h3>Explore every skill area.</h3></div>
              <p>Pick a topic to focus your next practice session.</p>
            </div>
            <div className="skill-map-grid">
              {skills.map((skill, index) => {
                const total = bank.filter((question) => question.skill === skill).length;
                const attempted = bank.reduce((count, question, questionIndex) => count + (question.skill === skill && saved.seen.includes(questionIndex) ? 1 : 0), 0);
                return (
                  <button
                    className="skill-tile"
                    key={skill}
                    type="button"
                    onClick={() => {
                      changeFilter(skill);
                      document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <span className="skill-tile-top"><span className="skill-tile-index">{String(index + 1).padStart(2, "0")}</span><ArrowRight size={15} /></span>
                    <strong>{skill}</strong>
                    <span className="skill-tile-count">{attempted} of {total} attempted</span>
                  </button>
                );
              })}
            </div>

            <div className="progress-strip">
              <div className="progress-strip-icon"><BarChart3 size={18} /></div>
              <div className="progress-summary">
                <strong>Your progress is saved on this device</strong>
                <span>{saved.seen.length} question{saved.seen.length === 1 ? "" : "s"} attempted · {accuracy === null ? "Your accuracy will appear here." : accuracy + "% correct so far"}</span>
              </div>
              <div className="progress-metric"><strong>{saved.seen.length}</strong><span>ATTEMPTED</span></div>
              <div className="progress-metric"><strong>{accuracy === null ? "—" : accuracy + "%"}</strong><span>ACCURACY</span></div>
              <button className="reset-button" type="button" onClick={reset} title="Reset saved progress" aria-label="Reset saved progress"><RotateCcw size={16} /></button>
            </div>
            <p className="privacy-note">Your progress is stored in this browser only. It won’t automatically transfer to another device or browser.</p>
          </section>
        </section>

        <section className="about-section" id="about">
          <div className="about-intro">
            <span className="section-label">A NOTE FROM THE CREATOR</span>
            <h2>Practice should<br /><em>make sense.</em></h2>
            <p>Good practice is more than picking a letter. It is learning to see the evidence and explain your choice.</p>
            <a href="#practice" className="text-link">Back to the practice room <ArrowRight size={14} /></a>
          </div>
          <div className="about-photo-wrap">
            <img className="about-photo" src="/omar-portrait.png" alt="Omar standing beside the sea on a beach" />
            <span className="photo-caption">OMAR / THE PERSON BEHIND THE PRACTICE ROOM</span>
          </div>
          <div className="about-copy">
            <span className="section-label">ABOUT OMAR</span>
            <h3>Hey, I’m Omar.</h3>
            <p>I scored 1480+ on the SAT and tutor through Schoolhouse. I created this space for students who want a more thoughtful way to practice SAT Reading &amp; Writing.</p>
            <p>When two answers look almost right, it helps to slow down and see exactly what the text supports—and what it doesn’t. My aim is to make that reasoning easier to follow, one question and one clear explanation at a time.</p>
            <p>This practice room is a work in progress. I hope it helps you build confidence through understanding.</p>
            <div className="about-signoff">Keep asking why. <Sparkles size={14} /></div>
          </div>
        </section>

        <section className="closing-band">
          <span className="closing-mark"><GraduationCap size={20} /></span>
          <div className="closing-copy"><span>ONE QUESTION AT A TIME</span><h2>Ready to keep improving?</h2></div>
          <a href="#practice" className="closing-button">Keep practicing <ArrowRight size={16} /></a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#top">omar<span>study</span></a>
        <span>Thoughtful practice for SAT Reading &amp; Writing.</span>
        <a className="back-top" href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
