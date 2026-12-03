import { useEffect, useMemo, useRef, useState } from "react";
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
  explanationSteps: string[];
  difficulty: "easy" | "medium" | "hard";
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

const encouragements = [
  "That’s what focused thinking looks like. Keep going!",
  "You earned that one — your reasoning is getting sharper.",
  "Excellent work. You matched the evidence to the answer.",
  "Correct! Every careful choice builds stronger SAT instincts.",
  "That’s a win. Trust the process you just used.",
  "Brilliant reasoning — keep that momentum going!",
  "Yes! You didn’t just guess; you found the support.",
  "Another step forward. Your consistency is paying off.",
  "Great catch. You noticed what the text actually says.",
  "Correct answer, stronger skills. Keep it up!",
  "You stayed with the evidence and it paid off. Nice work!",
  "One more skill strengthened. On to the next challenge!",
  "That’s a thoughtful answer. Be proud of the work behind it.",
  "You spotted the detail that matters. Keep building!",
  "Strong work! Careful reading makes a real difference.",
  "You got it. Keep bringing that same focus to the next one."
];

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
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | "easy" | "medium" | "hard">("all");
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [showSkillMenu, setShowSkillMenu] = useState(false);
  const [celebration, setCelebration] = useState<{ id: string; message: string } | null>(null);
  const lastEncouragementIndex = useRef(-1);

  useEffect(() => {
    setSaved(loadSaved());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved, ready]);


  useEffect(() => {
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!revealTargets.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      revealTargets.forEach((element) => element.classList.add("is-revealed"));
      return;
    }
    revealTargets.forEach((element, index) => {
      element.classList.add("scroll-reveal");
      element.style.setProperty("--reveal-delay", Math.min(index % 4, 3) * 55 + "ms");
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });
    revealTargets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [answer, filter, difficultyFilter]);

  useEffect(() => {
    if (!celebration) return;
    const timeoutId = window.setTimeout(() => setCelebration(null), 4600);
    return () => window.clearTimeout(timeoutId);
  }, [celebration]);

  const items = useMemo(() => {
    let matching: Item[];
    if (filter === "All skills") {
      matching = bank;
    } else {
      const domain = satDomains.find((entry) => entry.id === filter);
      matching = domain
        ? bank.filter((question) => (domain.skills as readonly string[]).includes(question.skill))
        : bank.filter((question) => question.skill === filter);
    }

    if (satDomains.some((domain) => domain.id === filter) && difficultyFilter !== "all") {
      matching = matching.filter((question) => question.difficulty === difficultyFilter);
    }
    return matching;
  }, [filter, difficultyFilter]);
  const currentIndex = items.length ? idx % items.length : 0;
  const item = items[currentIndex];
  const accuracy = saved.seen.length ? Math.round((100 * saved.correct) / saved.seen.length) : null;
  const questionProgress = items.length ? Math.round((100 * (currentIndex + 1)) / items.length) : 0;

  function select(letter: string) {
    if (answer || !item) return;
    setAnswer(letter);
    if (letter === item.correct) {
      let quoteIndex = Math.floor(Math.random() * encouragements.length);
      if (quoteIndex === lastEncouragementIndex.current) {
        quoteIndex = (quoteIndex + 1) % encouragements.length;
      }
      lastEncouragementIndex.current = quoteIndex;
      setCelebration({ id: item.id + "-" + Date.now(), message: encouragements[quoteIndex] });
    }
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
    setDifficultyFilter("all");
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
  const selectedDomainFilter = satDomains.find((domain) => domain.id === filter);

  return (
    <div className="site-shell practice-site-shell">
      {celebration && (
        <aside className="celebration-toast" key={celebration.id} role="status" aria-live="polite">
          <span className="celebration-toast-icon"><Sparkles size={22} /></span>
          <div className="celebration-toast-copy">
            <strong>That’s correct!</strong>
            <p>{celebration.message}</p>
            <span>KEEP THAT MOMENTUM GOING</span>
          </div>
          <button type="button" className="celebration-toast-close" onClick={() => setCelebration(null)} aria-label="Dismiss encouragement">
            <X size={16} />
          </button>
        </aside>
      )}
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
        <div data-reveal className="practice-page-heading">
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

        <div data-reveal className="practice-filter-bar">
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

        {selectedDomainFilter && (
          <section data-reveal className="domain-difficulty-filter" aria-label="Filter domain questions by difficulty">
            <div className="domain-difficulty-copy">
              <strong>Choose your difficulty</strong>
              <span>Filter questions within {selectedDomainFilter.shortName}</span>
            </div>
            <div className="domain-difficulty-options" role="group" aria-label="Question difficulty">
              {(["all", "easy", "medium", "hard"] as const).map((level) => {
                const count = bank.filter((question) =>
                  (selectedDomainFilter.skills as readonly string[]).includes(question.skill)
                  && (level === "all" || question.difficulty === level)
                ).length;
                const label = level === "all" ? "All levels" : level[0].toUpperCase() + level.slice(1);
                return (
                  <button
                    key={level}
                    type="button"
                    className={"domain-difficulty-button" + (difficultyFilter === level ? " is-active" : "")}
                    aria-pressed={difficultyFilter === level}
                    onClick={() => {
                      setDifficultyFilter(level);
                      setIdx(0);
                      setAnswer(null);
                    }}
                  >
                    {label}<span>{count}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div data-reveal className="practice-question-progress">
          <div className="question-progress-labels">
            <span>QUESTION {currentIndex + 1} <span className="progress-muted">OF {items.length}</span></span>
            <span>{questionProgress}% through this selection</span>
          </div>
          <div className="question-progress-track"><span style={{ width: questionProgress + "%" }} /></div>
        </div>

        {item && (
          <div data-reveal className="question-layout">
            <article className="passage-card">
              <div className="panel-overline"><span>01</span> READ THE PASSAGE</div>
              <div className="passage-text">{item.passage}</div>
              <div className="passage-footer"><span><BookOpenText size={15} /> Take your time with the text</span><span>PASSAGE</span></div>
            </article>

            <article className="question-card">
              <div className="question-meta">
                <span className="category-tag">{item.skill}</span>
                <div className="practice-question-tags">
                  <span className={"difficulty-tag difficulty-" + item.difficulty}>{item.difficulty.toUpperCase()}</span>
                  <span className="question-number">QUESTION {item.id}</span>
                </div>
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
          <section data-reveal className="explanation-panel" aria-live="polite">
            <div className="explanation-header">
              <div className="explanation-title">
                <span className="explanation-icon"><Sparkles size={18} /></span>
                <div><span className="section-label">ANSWER BREAKDOWN</span><h3>Understand the reasoning</h3></div>
              </div>
              <span className="explanation-badge">{answer === item.correct ? "CORRECT ANSWER FOUND" : "LEARN FROM THIS ONE"}</span>
            </div>
            <div className="walkthrough-box">
              <div className="walkthrough-heading">
                <span className="walkthrough-heading-icon"><GraduationCap size={19} /></span>
                <div>
                  <strong>Step-by-step walkthrough</strong>
                  <p>Follow the reasoning, not just the answer letter.</p>
                </div>
              </div>
              <ol className="walkthrough-steps">
                {item.explanationSteps.map((step, index) => (
                  <li key={index}>
                    <span className="walkthrough-step-number">{String(index + 1).padStart(2, "0")}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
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

        <div data-reveal className="practice-footer-actions">
          <a href="/" className="quiet-dashboard-link"><ArrowLeft size={15} /> Return to dashboard</a>
          <button type="button" className="reset-button" onClick={reset}><RotateCcw size={15} /> Reset saved progress</button>
        </div>
        <p className="privacy-note"><GraduationCap size={14} /> Your progress is saved in this browser. It stays here when you return to the dashboard.</p>
      </main>
    </div>
  );
}
