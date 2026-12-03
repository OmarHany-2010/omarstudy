import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpenText,
  Check,
  ChevronDown,
  GraduationCap,
  Home,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { questionBank } from "@/data/questions";
import { satDomains } from "@/data/satDomains";

type Item = {
  id: number;
  skill: string;
  passage: string;
  prompt: string;
  correct: string;
  choices: { letter: string; text: string; why: string }[];
  note: string;
};

type Saved = {
  seen: number[];
  correct: number;
  answers: Record<number, string>;
};

const bank = questionBank as Item[];
const skills = [...new Set(bank.map((question) => question.skill))];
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

function getInitialFilter() {
  if (typeof window === "undefined") return "All skills";
  const params = new URLSearchParams(window.location.search);
  const requestedSkill = params.get("skill");
  const requestedDomain = params.get("domain");
  if (requestedSkill && skills.includes(requestedSkill)) return requestedSkill;
  if (requestedDomain && satDomains.some((domain) => domain.id === requestedDomain)) return requestedDomain;
  return "All skills";
}

export default function Practice() {
  const [saved, setSaved] = useState<Saved>(empty);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState(getInitialFilter);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [showSkillMenu, setShowSkillMenu] = useState(false);

  useEffect(() => {
    setSaved(loadSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved, ready]);

  const items = useMemo(() => {
    if (filter === "All skills") return bank;
    const selectedDomain = satDomains.find((domain) => domain.id === filter);
    if (selectedDomain) return bank.filter((question) => (selectedDomain.skills as readonly string[]).includes(question.skill));
    return bank.filter((question) => question.skill === filter);
  }, [filter]);
  const currentIndex = items.length ? idx % items.length : 0;
  const item = items[currentIndex];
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
    setShowSkillMenu(false);
    const selectedDomain = satDomains.find((domain) => domain.id === category);
    const nextUrl = category === "All skills"
      ? "/practice"
      : selectedDomain
        ? "/practice?domain=" + encodeURIComponent(category)
        : "/practice?skill=" + encodeURIComponent(category);
    window.history.replaceState(null, "", nextUrl);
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

  const selectedDomain = satDomains.find((domain) => domain.id === filter)
    ?? satDomains.find((domain) => (domain.skills as readonly string[]).includes(filter));

  return (
    <div className="site-shell practice-site-shell">
      <header className="topbar practice-topbar">
        <a className="brand" href="/" aria-label="Back to Omar Study dashboard">
          <span className="brand-mark"><BookOpenText size={21} /></span>
          <span className="brand-copy">
            <strong>omar<span>study</span></strong>
            <small>SAT READING &amp; WRITING</small>
          </span>
        </a>
        <div className="practice-header-actions">
          <span className="header-progress"><BarChart3 size={16} /> {saved.seen.length} attempted <span className="header-progress-divider">·</span> {accuracy === null ? "New session" : accuracy + "% accuracy"}</span>
          <a className="dashboard-return-link" href="/"><Home size={16} /> Dashboard</a>
        </div>
      </header>

      <main className="practice-page">
        <div className="practice-page-heading">
          <div>
            <a className="back-dashboard" href="/"><ArrowLeft size={15} /> Back to dashboard</a>
            <div className="eyebrow practice-eyebrow"><span className="eyebrow-dot" /> FOCUSED PRACTICE</div>
            <h1>One question at a time.</h1>
            <p>Read carefully, choose the strongest answer, and learn from the explanation.</p>
          </div>
          <div className="practice-session-card">
            <span className="section-label">YOUR SESSION</span>
            <strong>{saved.seen.length} <small>questions attempted</small></strong>
            <div className="session-meter"><span style={{ width: Math.min(100, (100 * saved.seen.length) / bank.length) + "%" }} /></div>
            <span className="session-foot">{accuracy === null ? "Your accuracy will appear here." : accuracy + "% correct overall"}</span>
          </div>
        </div>

        <div className="practice-filter-bar">
          <div className="filter-bar-copy">
            <Target size={18} />
            <div><strong>{selectedDomain ? selectedDomain.name : "All SAT Reading & Writing skills"}</strong><span>{filter === "All skills" ? "Browse the full question bank" : satDomains.some((domain) => domain.id === filter) ? "All skills in this domain" : "Practicing: " + filter}</span></div>
          </div>
          <div className="skill-picker-wrap">
            <button className="skill-picker-button" type="button" onClick={() => setShowSkillMenu((show) => !show)} aria-expanded={showSkillMenu}>
              <span>{filter === "All skills" ? "Change skill" : "Change skill"}</span><ChevronDown size={17} />
            </button>
            {showSkillMenu && (
              <div className="skill-picker-menu">
                <button type="button" className={filter === "All skills" ? "picker-option picker-option-active" : "picker-option"} onClick={() => changeFilter("All skills")}>All skills <span>{bank.length}</span></button>
                {satDomains.map((domain) => (
                  <div className="picker-group" key={domain.id}>
                    <button type="button" className={"picker-group-title-button" + (filter === domain.id ? " picker-group-title-active" : "")} onClick={() => changeFilter(domain.id)}>{domain.name}<span>All {domain.skills.length} skills</span></button>
                    {domain.skills.map((skill) => (
                      <button type="button" className={filter === skill ? "picker-option picker-option-active" : "picker-option"} key={skill} onClick={() => changeFilter(skill)}>
                        {skill}<span>{bank.filter((question) => question.skill === skill).length}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="practice-question-progress">
          <div className="question-progress-labels">
            <span>QUESTION {currentIndex + 1} <span className="progress-muted">OF {items.length}</span></span>
            <span>{questionProgress}% through this selection</span>
          </div>
          <div className="question-progress-track"><span style={{ width: questionProgress + "%" }} /></div>
        </div>

        {item && (
          <div className="question-layout">
            <article className="passage-card">
              <div className="panel-overline"><span>01</span> READ THE PASSAGE</div>
              <div className="passage-text">{item.passage}</div>
              <div className="passage-footer"><span><BookOpenText size={15} /> Take your time with the text</span><span>PASSAGE</span></div>
            </article>

            <article className="question-card">
              <div className="question-meta">
                <span className="category-tag">{item.skill}</span>
                <span className="question-number">QUESTION {item.id}</span>
              </div>
              <h2>{item.prompt}</h2>
              <div className="choices" role="radiogroup" aria-label="Answer choices">
                {item.choices.map((choice) => {
                  const isCorrect = choice.letter === item.correct;
                  const isSelected = answer === choice.letter;
                  const stateClass = answer ? (isCorrect ? " choice-correct" : isSelected ? " choice-wrong" : " choice-dimmed") : "";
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
                      {answer && isCorrect && <Check className="choice-status" size={18} />}
                      {answer && isSelected && !isCorrect && <X className="choice-status" size={18} />}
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
                <button className="next-button" type="button" onClick={next}>Next question <ArrowRight size={16} /></button>
              </div>
            </article>
          </div>
        )}

        {answer && item && (
          <section className="explanation-panel" aria-live="polite">
            <div className="explanation-header">
              <div className="explanation-title">
                <span className="explanation-icon"><Sparkles size={18} /></span>
                <div><span className="section-label">ANSWER BREAKDOWN</span><h3>Understand the reasoning</h3></div>
              </div>
              <span className="explanation-badge">{answer === item.correct ? "CORRECT ANSWER FOUND" : "LEARN FROM THIS ONE"}</span>
            </div>
            <div className="strategy-box"><strong>Strategy to remember</strong><p>{item.note}</p></div>
            <div className="explanation-list">
              {item.choices.map((choice) => (
                <div className="explanation-row" key={choice.letter}>
                  <span className={choice.letter === item.correct ? "letter-correct" : "explanation-letter"}>
                    {choice.letter === item.correct ? <Check size={14} /> : choice.letter}
                  </span>
                  <div><strong>{choice.letter === item.correct ? "Correct answer" : "Choice " + choice.letter}</strong><p>{choice.why}</p></div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="practice-footer-actions">
          <a href="/" className="quiet-dashboard-link"><ArrowLeft size={15} /> Return to dashboard</a>
          <button type="button" className="reset-button" onClick={reset}><RotateCcw size={15} /> Reset saved progress</button>
        </div>
        <p className="privacy-note"><GraduationCap size={14} /> Your progress is saved in this browser. It stays here when you return to the dashboard.</p>
      </main>
    </div>
  );
}
