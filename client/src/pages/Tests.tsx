import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpenText,
  ChevronRight,
  Clock3,
  Flag,
  Home,
  RotateCcw,
  ShieldCheck,
  Target,
  Timer,
  Trophy,
  X,
} from "lucide-react";
import { satDomains } from "@/data/satDomains";
import { satReadingTests, type SATReadingTest, type TestQuestion } from "@/data/satTests";

type Phase = "catalog" | "instructions" | "module" | "results";
type ModuleNumber = 1 | 2;
type ModuleTwoRoute = "standard" | "advanced";
type HighlightColor = "red" | "green" | "blue" | "pink";
type PassageHighlight = { start: number; end: number; color: HighlightColor };
type PendingSelection = { start: number; end: number; text: string };
function renderHighlightedText(text: string, highlights: PassageHighlight[]) {
  const segments: ReactNode[] = [];
  let cursor = 0;
  const ordered = [...highlights].sort((a, b) => a.start - b.start);
  ordered.forEach((highlight, index) => {
    const start = Math.max(cursor, Math.min(text.length, highlight.start));
    const end = Math.max(start, Math.min(text.length, highlight.end));
    if (start > cursor) segments.push(text.slice(cursor, start));
    if (end > start) {
      segments.push(<mark className={"test-student-highlight highlight-" + highlight.color} key={index}>{text.slice(start, end)}</mark>);
    }
    cursor = end;
  });
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}

function renderReviewHighlight(question: TestQuestion) {
  const text = question.passage;
  const target = question.reviewHighlight;
  const start = target ? text.indexOf(target) : -1;
  if (start < 0) return text;
  const end = start + target.length;
  return (
    <>
      {text.slice(0, start)}
      <mark className="test-review-evidence-highlight">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

function skillAdvice(skill: string) {
  const advice: Record<string, string> = {
    "Central ideas and details": "Summarize the whole passage in one sentence. Choose the option that captures its central point, not one small detail.",
    "Inferences": "Make the smallest conclusion supported by the text. Avoid adding motives, causes, or universal claims.",
    "Command of evidence": "Break the claim into its key relationship, then choose evidence that directly measures that relationship.",
    "Words in context": "Predict a plain-language meaning from the sentence before comparing the answer choices.",
    "Text structure and purpose": "Describe what the sentence does in the passage: introduce, support, contrast, qualify, or conclude.",
    "Cross-text connections": "Identify each author position, then decide whether the second text agrees, qualifies, or challenges the first.",
    "Rhetorical synthesis": "Use only the notes needed to meet the student stated goal. Do not add unsupported information.",
    "Transitions": "Name the logical relationship between the two ideas before choosing a transition.",
    "Boundaries": "Find the subject and verb in each clause. Use correct punctuation to separate independent clauses.",
    "Form, structure, and sense": "Identify the true subject, ignore interrupting phrases, and check that the verb agrees and completes the sentence.",
  };
  return advice[skill] ?? "Review the explanation steps and practise this skill in the focused practice room.";
}

type HistoryItem = {
  testId: number;
  scoreEstimate: number;
  correct: number;
  elapsedSeconds: number;
  completedAt: string;
};

type CompletedAttempt = {
  test: SATReadingTest;
  questions: TestQuestion[];
  answers: Record<number, string>;
  questionTimes: Record<number, number>;
  correct: number;
  scoreEstimate: number;
  elapsedSeconds: number;
  moduleOneCorrect: number;
  route: ModuleTwoRoute;
  completedAt: string;
};

const MODULE_SECONDS = 32 * 60;
const HISTORY_KEY = "omar-study-sat-test-history-v1";

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60).toString().padStart(2, "0");
  const remaining = (safe % 60).toString().padStart(2, "0");
  return minutes + ":" + remaining;
}

function readHistory(): HistoryItem[] {
  try {
    const value = localStorage.getItem(HISTORY_KEY);
    return value ? JSON.parse(value) as HistoryItem[] : [];
  } catch {
    return [];
  }
}

function scoreEstimate(correct: number, total: number) {
  // A transparent linear practice conversion, not the College Board scoring model.
  return Math.max(200, Math.min(800, Math.round(200 + (600 * correct) / total)));
}

export default function Tests() {
  const [phase, setPhase] = useState<Phase>("catalog");
  const [selectedTest, setSelectedTest] = useState<SATReadingTest>(satReadingTests[0]);
  const [moduleNumber, setModuleNumber] = useState<ModuleNumber>(1);
  const [moduleTwoRoute, setModuleTwoRoute] = useState<ModuleTwoRoute | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<number[]>([]);
  const [eliminatedChoices, setEliminatedChoices] = useState<Record<number, string[]>>({});
  const [userHighlights, setUserHighlights] = useState<Record<number, PassageHighlight[]>>({});
  const [pendingSelection, setPendingSelection] = useState<PendingSelection | null>(null);
  const passageTextRef = useRef<HTMLDivElement>(null);
  const [moduleRemaining, setModuleRemaining] = useState(MODULE_SECONDS);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [questionTimes, setQuestionTimes] = useState<Record<number, number>>({});
  const [moduleOneCorrect, setModuleOneCorrect] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>(readHistory);
  const [attempt, setAttempt] = useState<CompletedAttempt | null>(null);

  const currentQuestions = useMemo(() => {
    if (moduleNumber === 1) return selectedTest.moduleOne;
    return moduleTwoRoute === "advanced"
      ? selectedTest.moduleTwoAdvanced
      : selectedTest.moduleTwoStandard;
  }, [moduleNumber, moduleTwoRoute, selectedTest]);

  const currentQuestion = currentQuestions[questionIndex];
  const answeredCount = currentQuestions.filter((question) => answers[question.id]).length;
  const remainingInModule = currentQuestions.length - answeredCount;
  const currentQuestionSeconds = currentQuestion ? questionTimes[currentQuestion.id] ?? 0 : 0;
  const activeStudentHighlights = currentQuestion ? userHighlights[currentQuestion.id] ?? [] : [];
  const isLowTime = moduleRemaining <= 300;
  const averageQuestionSeconds = attempt
    ? Math.round(attempt.elapsedSeconds / Math.max(1, attempt.questions.length))
    : 0;
  const skillPerformance = attempt
    ? [...new Set(attempt.questions.map((question) => question.skill))]
        .map((skill) => {
          const questions = attempt.questions.filter((question) => question.skill === skill);
          const correct = questions.filter((question) => attempt.answers[question.id] === question.correct).length;
          return {
            skill,
            correct,
            total: questions.length,
            accuracy: Math.round((correct / Math.max(1, questions.length)) * 100),
          };
        })
        .sort((a, b) => a.accuracy - b.accuracy || a.skill.localeCompare(b.skill))
    : [];
  const weakestSkills = skillPerformance.slice(0, 3);
  const strongestSkill = skillPerformance.length ? skillPerformance[skillPerformance.length - 1] : null;

  useEffect(() => {
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!revealTargets.length) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealTargets.forEach((element) => element.classList.add("is-revealed"));
      return;
    }

    revealTargets.forEach((element, index) => {
      element.classList.add("scroll-reveal");
      element.style.setProperty("--reveal-delay", Math.min(index % 5, 4) * 65 + "ms");
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [phase, attempt?.test.id]);

  useEffect(() => {
    if (phase !== "module") return;
    const activeQuestionId = currentQuestion?.id;
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
      setModuleRemaining((seconds) => Math.max(0, seconds - 1));
      if (activeQuestionId !== undefined) {
        setQuestionTimes((times) => ({
          ...times,
          [activeQuestionId]: (times[activeQuestionId] ?? 0) + 1,
        }));
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [phase, moduleNumber, moduleTwoRoute, questionIndex, currentQuestion?.id]);

  function chooseTest(test: SATReadingTest) {
    setSelectedTest(test);
    setPhase("instructions");
  }

  function startTest() {
    setModuleNumber(1);
    setModuleTwoRoute(null);
    setQuestionIndex(0);
    setAnswers({});
    setFlagged([]);
    setEliminatedChoices({});
    setUserHighlights({});
    setPendingSelection(null);
    setModuleRemaining(MODULE_SECONDS);
    setElapsedSeconds(0);
    setQuestionTimes({});
    setModuleOneCorrect(0);
    setAttempt(null);
    setPhase("module");
  }

  function finishCurrentModule() {
    if (moduleNumber === 1) {
      const firstModuleCorrect = selectedTest.moduleOne.reduce(
        (total, question) => total + (answers[question.id] === question.correct ? 1 : 0),
        0,
      );
      const route: ModuleTwoRoute = firstModuleCorrect >= 18 ? "advanced" : "standard";
      setModuleOneCorrect(firstModuleCorrect);
      setModuleTwoRoute(route);
      setModuleNumber(2);
      setQuestionIndex(0);
      setModuleRemaining(MODULE_SECONDS);
      return;
    }

    const route = moduleTwoRoute ?? "standard";
    const moduleTwoQuestions =
      route === "advanced" ? selectedTest.moduleTwoAdvanced : selectedTest.moduleTwoStandard;
    const completedQuestions = [...selectedTest.moduleOne, ...moduleTwoQuestions];
    const correct = completedQuestions.reduce(
      (total, question) => total + (answers[question.id] === question.correct ? 1 : 0),
      0,
    );
    const completed: CompletedAttempt = {
      test: selectedTest,
      questions: completedQuestions,
      answers,
      questionTimes,
      correct,
      scoreEstimate: scoreEstimate(correct, completedQuestions.length),
      elapsedSeconds,
      moduleOneCorrect,
      route,
      completedAt: new Date().toISOString(),
    };
    setAttempt(completed);
    setHistory((previous) => {
      const next = [
        {
          testId: selectedTest.id,
          scoreEstimate: completed.scoreEstimate,
          correct,
          elapsedSeconds,
          completedAt: completed.completedAt,
        },
        ...previous,
      ].slice(0, 10);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // The current result remains available even if browser storage is full.
      }
      return next;
    });
    setPhase("results");
  }

  useEffect(() => {
    if (phase === "module" && moduleRemaining === 0) {
      finishCurrentModule();
    }
    // Module completion is intentionally triggered only when the countdown reaches zero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, moduleRemaining]);

  function finishWithConfirmation() {
    const unanswered = currentQuestions.length - answeredCount;
    const message =
      unanswered > 0
        ? "You still have " + unanswered + " unanswered question(s). Submit this module anyway?"
        : "Submit this module and continue?";
    if (window.confirm(message)) finishCurrentModule();
  }

  function capturePassageSelection() {
    const root = passageTextRef.current;
    const selection = window.getSelection();
    if (!root || !selection || selection.rangeCount === 0) {
      setPendingSelection(null);
      return;
    }
    const range = selection.getRangeAt(0);
    if (!root.contains(range.commonAncestorContainer)) {
      setPendingSelection(null);
      return;
    }
    const selectedText = range.toString();
    if (!selectedText.trim()) {
      setPendingSelection(null);
      return;
    }
    const before = document.createRange();
    before.selectNodeContents(root);
    before.setEnd(range.startContainer, range.startOffset);
    const start = before.toString().length;
    setPendingSelection({ start, end: start + selectedText.length, text: selectedText });
  }

  function addPassageHighlight(color: HighlightColor) {
    if (!currentQuestion || !pendingSelection) return;
    const { start, end } = pendingSelection;
    setUserHighlights((previous) => ({
      ...previous,
      [currentQuestion.id]: [
        ...(previous[currentQuestion.id] ?? []).filter(
          (item) => item.end <= start || item.start >= end,
        ),
        { start, end, color },
      ].sort((a, b) => a.start - b.start),
    }));
    setPendingSelection(null);
    window.getSelection()?.removeAllRanges();
  }

  function clearPassageHighlights() {
    if (!currentQuestion) return;
    setUserHighlights((previous) => {
      const next = { ...previous };
      delete next[currentQuestion.id];
      return next;
    });
    setPendingSelection(null);
    window.getSelection()?.removeAllRanges();
  }

  function selectAnswer(letter: string) {
    if (!currentQuestion) return;
    setAnswers((previous) => ({ ...previous, [currentQuestion.id]: letter }));
    // Clear a student's personal marks when they commit an answer. Our guided
    // evidence highlights are shown later, in the answer review after the test.
    clearPassageHighlights();
  }

  function toggleFlag() {
    if (!currentQuestion) return;
    setFlagged((previous) =>
      previous.includes(currentQuestion.id)
        ? previous.filter((id) => id !== currentQuestion.id)
        : [...previous, currentQuestion.id],
    );
  }

  function toggleEliminatedChoice(letter: string) {
    if (!currentQuestion || answers[currentQuestion.id] === letter) return;
    setEliminatedChoices((previous) => {
      const existing = previous[currentQuestion.id] ?? [];
      const updated = existing.includes(letter)
        ? existing.filter((choice) => choice !== letter)
        : [...existing, letter];
      return { ...previous, [currentQuestion.id]: updated };
    });
  }

  function exitTest() {
    if (window.confirm("Exit this test? Your current attempt will not be saved.")) {
      setPhase("catalog");
    }
  }

  function retryTest() {
    setPhase("instructions");
  }

  return (
    <div className="site-shell test-site-shell">
      <header className="topbar test-topbar">
        <a className="brand" href="/" aria-label="Back to Omar Study dashboard">
          <span className="brand-mark"><BookOpenText size={21} /></span>
          <span className="brand-copy">
            <strong>omar<span>study</span></strong>
            <small>SAT READING &amp; WRITING</small>
          </span>
        </a>
        <div className="test-topbar-actions">
          {phase === "module" ? (
            <button type="button" className="test-exit-button" onClick={exitTest}>
              <X size={15} /> Exit test
            </button>
          ) : (
            <a className="dashboard-return-link" href="/"><Home size={16} /> Dashboard</a>
          )}
        </div>
      </header>

      {phase === "catalog" && (
        <main className="tests-page">
          <div className="tests-heading">
            <a className="back-dashboard" href="/"><ArrowLeft size={15} /> Back to dashboard</a>
            <div className="eyebrow practice-eyebrow"><span className="eyebrow-dot" /> FULL-LENGTH PRACTICE</div>
            <h1>Five chances to prove your progress.</h1>
            <p>Take a complete SAT Reading &amp; Writing practice test with two timed modules, question navigation, and a score report.</p>
          </div>

          <section data-reveal className="test-format-strip" aria-label="Practice test format">
            <div><BookOpenText size={18} /><strong>54 questions</strong><span>27 in each module</span></div>
            <div><Clock3 size={18} /><strong>64 minutes</strong><span>32 minutes per module</span></div>
            <div><Timer size={18} /><strong>Live timers</strong><span>Whole test and each question</span></div>
            <div><BarChart3 size={18} /><strong>Score estimate</strong><span>200–800 Reading &amp; Writing</span></div>
          </section>

          <div data-reveal className="tests-section-title">
            <div><span className="section-label">CHOOSE YOUR TEST</span><h2>Start a full practice test.</h2></div>
            <span className="tests-count-label">5 ORIGINAL TESTS</span>
          </div>
          <section data-reveal className="test-catalog-grid">
            {satReadingTests.map((test, index) => {
              const previous = history.filter((item) => item.testId === test.id).sort((a, b) => b.scoreEstimate - a.scoreEstimate)[0];
              return (
                <article className="test-catalog-card" key={test.id}>
                  <div className="test-card-topline">
                    <span className="test-index">0{index + 1}</span>
                    <span className="test-status-tag">{previous ? "ATTEMPTED" : "READY TO START"}</span>
                  </div>
                  <h3>{test.title}</h3>
                  <p>{test.subtitle}</p>
                  <div className="test-card-meta"><span><BookOpenText size={14} /> 2 modules</span><span><Clock3 size={14} /> 64 min</span></div>
                  {previous && (
                    <div className="test-previous-score">
                      <span>Best saved attempt</span><strong>{previous.scoreEstimate}<small> / 800</small></strong>
                    </div>
                  )}
                  <button type="button" className="test-card-button" onClick={() => chooseTest(test)}>
                    {previous ? "Retake this test" : "View test instructions"} <ArrowRight size={16} />
                  </button>
                </article>
              );
            })}
          </section>

          <aside data-reveal className="test-honesty-note">
            <ShieldCheck size={19} />
            <p><strong>Original practice material.</strong> These are SAT-style questions created for this site, not copied Bluebook questions. The second module uses a simplified practice difficulty route, and the 200–800 score is an estimate—not an official College Board score.</p>
          </aside>
        </main>
      )}

      {phase === "instructions" && (
        <main className="tests-page test-instructions-page">
          <a className="back-dashboard" href="#" onClick={(event) => { event.preventDefault(); setPhase("catalog"); }}><ArrowLeft size={15} /> All practice tests</a>
          <div className="eyebrow practice-eyebrow"><span className="eyebrow-dot" /> BEFORE YOU BEGIN</div>
          <h1>{selectedTest.title}</h1>
          <p className="test-instructions-lead">A focused, full-length Reading &amp; Writing simulation.</p>

          <section data-reveal className="test-instructions-grid">
            <div className="test-instructions-main">
              <div className="test-instructions-summary">
                <div><strong>27</strong><span>questions in Module 1</span></div>
                <div><strong>32:00</strong><span>Module 1 time limit</span></div>
                <div><strong>27</strong><span>questions in Module 2</span></div>
                <div><strong>32:00</strong><span>Module 2 time limit</span></div>
              </div>
              <h2>How this test works</h2>
              <ol className="test-instructions-list">
                <li><span>01</span><div><strong>Work through Module 1</strong><p>You have 32 minutes. You can move between questions, change answers, and mark questions for review within this module.</p></div></li>
                <li><span>02</span><div><strong>Module 2 adjusts to your result</strong><p>For this practice simulator, 18 or more correct answers in Module 1 opens the more challenging route. Otherwise, the standard route is selected.</p></div></li>
                <li><span>03</span><div><strong>Finish Module 2</strong><p>You have another 32 minutes. Once you submit a module or its timer expires, you cannot return to it.</p></div></li>
                <li><span>04</span><div><strong>Review your score report</strong><p>See your estimated score, domain breakdown, time spent, and explanations after the test.</p></div></li>
              </ol>
              <button type="button" className="test-start-button" onClick={startTest}>Start {selectedTest.title} <ArrowRight size={17} /></button>
            </div>
            <aside className="test-instructions-side">
              <span className="test-side-icon"><Timer size={22} /></span>
              <h3>Three timers are included.</h3>
              <p><strong>Overall timer</strong> tracks your total test time.</p>
              <p><strong>Module timer</strong> counts down from 32 minutes.</p>
              <p><strong>Question timer</strong> records time spent on each question, including when you return to it.</p>
              <div className="test-side-caveat">The practice score is a simplified estimate. College Board uses a more complex adaptive scoring model.</div>
            </aside>
          </section>
        </main>
      )}

      {phase === "module" && currentQuestion && (
        <main className="test-running-page">
          <div className="test-running-heading">
            <div>
              <a className="test-back-link" href="#" onClick={(event) => { event.preventDefault(); exitTest(); }}><ArrowLeft size={14} /> Exit test</a>
              <div className="eyebrow practice-eyebrow"><span className="eyebrow-dot" /> {selectedTest.title.toUpperCase()}</div>
              <h1>Reading &amp; Writing <span>· Module {moduleNumber}</span></h1>
              <p>{moduleNumber === 1 ? "Answer each question and review your choices before submitting." : moduleTwoRoute === "advanced" ? "Your Module 1 result opened the more challenging practice route." : "Your Module 1 result opened the standard practice route."}</p>
            </div>
            <div className="test-timer-row">
              <div className="test-timer-card test-overall-timer"><span><Timer size={14} /> TOTAL ELAPSED</span><strong>{formatTime(elapsedSeconds)}</strong></div>
              <div className={"test-timer-card test-module-timer" + (isLowTime ? " test-timer-warning" : "")}><span><Clock3 size={14} /> MODULE TIME LEFT</span><strong>{formatTime(moduleRemaining)}</strong></div>
              <div className="test-timer-card test-question-timer"><span><Target size={14} /> THIS QUESTION</span><strong>{formatTime(currentQuestionSeconds)}</strong></div>
            </div>
          </div>

          <div className="test-module-progress">
            <div className="test-module-progress-copy"><span>MODULE {moduleNumber} PROGRESS</span><strong>Question {questionIndex + 1} of 27</strong></div>
            <div className="test-module-progress-track"><span style={{ width: ((questionIndex + 1) / 27) * 100 + "%" }} /></div>
          </div>

          <section data-reveal className="test-question-layout">
            <article className="test-passage-card">
              <div className="test-panel-label"><span>PASSAGE</span><span>{currentQuestion.domainName}</span></div>
              <div className="test-highlighter-toolbar" aria-label="Passage highlighter">
                <span>SELECT TEXT, THEN HIGHLIGHT</span>
                <div className="test-highlighter-colors">
                  {(["red", "green", "blue", "pink"] as HighlightColor[]).map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={"test-highlight-color-button highlight-swatch-" + color}
                      disabled={!pendingSelection}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => addPassageHighlight(color)}
                      aria-label={"Highlight selected text " + color}
                      title={"Highlight " + color}
                    />
                  ))}
                  <button type="button" className="test-highlight-clear-button" onMouseDown={(event) => event.preventDefault()} onClick={clearPassageHighlights} disabled={activeStudentHighlights.length === 0}>Clear</button>
                </div>
              </div>
              <div
                className="test-passage-text test-selectable-passage"
                ref={passageTextRef}
                onMouseUp={capturePassageSelection}
                onTouchEnd={capturePassageSelection}
                onKeyUp={capturePassageSelection}
              >
                {renderHighlightedText(currentQuestion.passage, activeStudentHighlights)}
              </div>
              <div className="test-highlight-selection-status" aria-live="polite">
                {pendingSelection ? "Selected: “" + pendingSelection.text + "”" : activeStudentHighlights.length ? activeStudentHighlights.length + " highlight(s) saved for this question" : "Select a word, phrase, or sentence to highlight it"}
              </div>
              <div className="test-passage-foot"><BookOpenText size={14} /> Your highlights clear when you choose an answer. Guided evidence appears in the review.</div>
            </article>

            <article className="test-question-card">
              <div className="test-question-topline">
                <span className="test-question-number">QUESTION {questionIndex + 1}</span>
                <button type="button" className={"test-flag-button" + (flagged.includes(currentQuestion.id) ? " test-flag-active" : "")} onClick={toggleFlag}>
                  <Flag size={15} /> {flagged.includes(currentQuestion.id) ? "Marked" : "Mark for review"}
                </button>
              </div>
              <h2>{currentQuestion.prompt}</h2>
              <div className="test-answer-choices" role="radiogroup" aria-label="Answer choices">
                {currentQuestion.choices.map((choice) => {
                  const isSelected = answers[currentQuestion.id] === choice.letter;
                  const isEliminated = (eliminatedChoices[currentQuestion.id] ?? []).includes(choice.letter);
                  return (
                    <div className={"test-answer-choice-row" + (isEliminated ? " is-eliminated" : "")} key={choice.letter}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={isEliminated}
                        className={"test-answer-choice" + (isSelected ? " test-answer-selected" : "") + (isEliminated ? " test-answer-eliminated" : "")}
                        onClick={() => selectAnswer(choice.letter)}
                      >
                        <span className="test-answer-letter">{choice.letter}</span>
                        <span>{choice.text}</span>
                        {isSelected && <span className="test-answer-selected-indicator">Selected</span>}
                      </button>
                      <button
                        type="button"
                        className={"test-eliminate-choice-button" + (isEliminated ? " is-eliminated" : "")}
                        onClick={() => toggleEliminatedChoice(choice.letter)}
                        disabled={isSelected}
                        aria-pressed={isEliminated}
                        aria-label={(isEliminated ? "Restore " : "Eliminate ") + "choice " + choice.letter}
                        title={isEliminated ? "Restore choice" : "Eliminate choice"}
                      >
                        <X size={14} />
                        <span>{isEliminated ? "Restore" : "Eliminate"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="test-question-bottom">
                <span>{answers[currentQuestion.id] ? "Answer saved" : "No answer selected"}</span>
                <div>
                  <button type="button" className="test-secondary-button" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => Math.max(0, index - 1))}>Previous</button>
                  {questionIndex < 26 ? (
                    <button type="button" className="test-next-button" onClick={() => setQuestionIndex((index) => Math.min(26, index + 1))}>Next <ArrowRight size={15} /></button>
                  ) : (
                    <button type="button" className="test-next-button" onClick={finishWithConfirmation}>Submit Module <ChevronRight size={15} /></button>
                  )}
                </div>
              </div>
            </article>
          </section>

          <section data-reveal className="test-question-navigator">
            <div className="test-navigator-heading"><strong>Question navigator</strong><span>{answeredCount}/27 answered · {flagged.filter((id) => currentQuestions.some((question) => question.id === id)).length} marked</span></div>
            <div className="test-question-grid">
              {currentQuestions.map((question, index) => (
                <button
                  key={question.id}
                  type="button"
                  className={
                    "test-question-grid-button" +
                    (index === questionIndex ? " is-current" : "") +
                    (answers[question.id] ? " is-answered" : "") +
                    (flagged.includes(question.id) ? " is-flagged" : "")
                  }
                  aria-label={"Go to question " + (index + 1) + (answers[question.id] ? ", answered" : ", unanswered")}
                  aria-current={index === questionIndex ? "step" : undefined}
                  onClick={() => setQuestionIndex(index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="test-navigator-legend"><span><i className="legend-current" /> Current</span><span><i className="legend-answered" /> Answered</span><span><i className="legend-flagged" /> Marked for review</span></div>
          </section>

          <div className="test-submit-row">
            <span>{remainingInModule} question{remainingInModule === 1 ? "" : "s"} unanswered</span>
            <button type="button" className="test-submit-button" onClick={finishWithConfirmation}>
              {moduleNumber === 1 ? "Submit Module 1" : "Finish test"} <ArrowRight size={16} />
            </button>
          </div>
          <p className="test-no-feedback-note"><ShieldCheck size={14} /> Answers and explanations are hidden until you finish the full test.</p>
        </main>
      )}

      {phase === "results" && attempt && (
        <main className="tests-page test-results-page">
          <div className="eyebrow practice-eyebrow"><span className="eyebrow-dot" /> TEST COMPLETE</div>
          <div className="test-results-heading"><div><h1>You finished {attempt.test.title}.</h1><p>Here is your Reading &amp; Writing performance report.</p></div><span className="test-results-trophy"><Trophy size={29} /></span></div>

          <section data-reveal className="test-score-overview">
            <div className="test-score-main">
              <span className="section-label">ESTIMATED READING &amp; WRITING SCORE</span>
              <strong>{attempt.scoreEstimate}<small> / 800</small></strong>
              <p>{attempt.correct} of 54 questions correct</p>
              <div className="test-score-progress"><span style={{ width: ((attempt.scoreEstimate - 200) / 600) * 100 + "%" }} /></div>
              <small className="test-score-caveat">Practice estimate only. This is not an official College Board score.</small>
            </div>
            <div className="test-score-stats">
              <div><span>Overall accuracy</span><strong>{Math.round((attempt.correct / 54) * 100)}%</strong></div>
              <div><span>Total test time</span><strong>{formatTime(attempt.elapsedSeconds)}</strong></div>
              <div><span>Average per question</span><strong>{formatTime(averageQuestionSeconds)}</strong></div>
              <div><span>Module 1 result</span><strong>{attempt.moduleOneCorrect}/27</strong></div>
              <div><span>Module 2 route</span><strong>{attempt.route === "advanced" ? "Challenging" : "Standard"}</strong></div>
            </div>
          </section>

          <section data-reveal className="test-domain-results">
            <div className="tests-section-title"><div><span className="section-label">SKILL BREAKDOWN</span><h2>Where you stand.</h2></div></div>
            <div className="test-domain-result-grid">
              {satDomains.map((domain) => {
                const questions = attempt.questions.filter((question) => (domain.skills as readonly string[]).includes(question.skill));
                const correct = questions.filter((question) => attempt.answers[question.id] === question.correct).length;
                const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
                return (
                  <div className="test-domain-result" key={domain.id}>
                    <div><strong>{domain.shortName}</strong><span>{correct}/{questions.length} correct · {percent}%</span></div>
                    <div className="test-domain-result-track"><span style={{ width: percent + "%" }} /></div>
                  </div>
                );
              })}
            </div>
          </section>

          <section data-reveal className="test-skill-analytics">
            <div className="tests-section-title">
              <div><span className="section-label">PERSONAL PERFORMANCE ANALYTICS</span><h2>Your strengths and weak points.</h2></div>
              <span className="tests-count-label">10 SAT SKILLS</span>
            </div>
            <div className="test-insights-cards">
              <article className="test-insight-card test-insight-weak">
                <span className="test-insight-overline">MOST ROOM TO IMPROVE</span>
                <strong>{weakestSkills[0]?.skill ?? "Not available"}</strong>
                <span>{weakestSkills[0]?.correct ?? 0} of {weakestSkills[0]?.total ?? 0} correct · {weakestSkills[0]?.accuracy ?? 0}%</span>
                <p>{weakestSkills[0] ? skillAdvice(weakestSkills[0].skill) : "Complete the test to receive skill-specific feedback."}</p>
              </article>
              <article className="test-insight-card test-insight-strong">
                <span className="test-insight-overline">STRONGEST SKILL</span>
                <strong>{strongestSkill?.skill ?? "Not available"}</strong>
                <span>{strongestSkill?.correct ?? 0} of {strongestSkill?.total ?? 0} correct · {strongestSkill?.accuracy ?? 0}%</span>
                <p>Keep this skill sharp while you focus your next study session on the areas with the most room to improve.</p>
              </article>
            </div>
            <div className="test-skill-performance-list">
              {skillPerformance.map((item, index) => (
                <article className={"test-skill-performance-row" + (index < 3 ? " is-weak" : index === skillPerformance.length - 1 ? " is-strong" : "")} key={item.skill}>
                  <div className="test-skill-performance-heading">
                    <strong>{item.skill}</strong>
                    <span>{item.correct}/{item.total} correct · {item.accuracy}%</span>
                  </div>
                  <div className="test-domain-result-track"><span style={{ width: item.accuracy + "%" }} /></div>
                  {index < 3 && <p>Study focus: {skillAdvice(item.skill)}</p>}
                </article>
              ))}
            </div>
            <p className="test-analytics-footnote">Skill accuracy is based on the questions assigned to each skill in this test. Use it as a study guide, not as a permanent measure of ability.</p>
          </section>

          <section data-reveal className="test-answer-review">
            <div className="tests-section-title"><div><span className="section-label">QUESTION-BY-QUESTION REVIEW</span><h2>Learn from every answer.</h2></div><span className="tests-count-label">54 QUESTIONS</span></div>
            <div className="test-review-list">
              {attempt.questions.map((question, index) => {
                const selected = attempt.answers[question.id];
                const isCorrect = selected === question.correct;
                const selectedChoice = question.choices.find((choice) => choice.letter === selected);
                const correctChoice = question.choices.find((choice) => choice.letter === question.correct);
                return (
                  <details className="test-review-item" key={question.id}>
                    <summary>
                      <span className={"test-review-status" + (isCorrect ? " is-correct" : " is-wrong")}>{isCorrect ? "✓" : "×"}</span>
                      <span className="test-review-title">Question {index + 1}<small>{question.skill}</small></span>
                      <span className="test-review-time">{formatTime(attempt.questionTimes[question.id] ?? 0)}</span>
                      <ChevronRight size={17} />
                    </summary>
                    <div className="test-review-content">
                      <div className="test-review-reading-grid">
                        <div className="test-review-passage-card">
                          <div className="test-review-evidence-label"><span>{question.reviewHighlightLabel}</span><small>GUIDED HIGHLIGHT</small></div>
                          <p className="test-review-passage">{renderReviewHighlight(question)}</p>
                        </div>
                        <div className="test-main-idea-card">
                          <span className="section-label">WHAT THE TEXT IS ABOUT</span>
                          <strong>{question.passageTopic}</strong>
                          <p>{question.passageSummary}</p>
                        </div>
                      </div>
                      <h3>{question.prompt}</h3>
                      <div className="test-review-answer-summary">
                        <p><strong>Your answer:</strong> {selected ? selected + ". " + (selectedChoice?.text ?? "") : "Not answered"}</p>
                        <p><strong>Correct answer:</strong> {question.correct + ". " + (correctChoice?.text ?? "")}</p>
                      </div>
                      <div className="test-review-explanation">
                        <div className="test-review-explanation-heading"><strong>Step-by-step solution</strong><span>HOW TO THINK IT THROUGH</span></div>
                        <ol className="test-review-steps">
                          {question.explanationSteps.map((step, stepIndex) => <li key={stepIndex}><span>{String(stepIndex + 1).padStart(2, "0")}</span><p>{step}</p></li>)}
                        </ol>
                      </div>
                      <div className="test-review-strategy"><strong>Strategy to remember</strong><p>{question.note}</p></div>
                      <section className="test-choice-explanations">
                        <div className="test-choice-explanations-heading"><strong>Why each answer choice works or does not work</strong><span>ALL FOUR OPTIONS</span></div>
                        {question.choices.map((choice) => (
                          <article
                            className={"test-choice-explanation" + (choice.letter === question.correct ? " is-correct" : "") + (choice.letter === selected ? " is-selected" : "")}
                            key={choice.letter}
                          >
                            <div className="test-choice-explanation-top">
                              <span className="test-choice-explanation-letter">{choice.letter}</span>
                              <strong>{choice.text}</strong>
                              <div className="test-choice-explanation-tags">
                                {choice.letter === question.correct && <span className="test-correct-tag">Correct</span>}
                                {choice.letter === selected && <span className="test-selected-tag">Your choice</span>}
                              </div>
                            </div>
                            <p>{choice.why}</p>
                          </article>
                        ))}
                      </section>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>

          <div className="test-results-actions">
            <button type="button" className="test-secondary-button" onClick={() => setPhase("catalog")}><ArrowLeft size={15} /> All tests</button>
            <button type="button" className="test-start-button" onClick={retryTest}><RotateCcw size={16} /> Retake {attempt.test.title}</button>
            <a href="/practice" className="test-results-practice-link">Practice individual skills <ArrowRight size={15} /></a>
          </div>
          <aside className="test-honesty-note"><ShieldCheck size={19} /><p><strong>About this estimate.</strong> The score is calculated from your percentage correct using a simple linear conversion. The real SAT uses adaptive item-response scoring, so this number is for practice and progress tracking only.</p></aside>
        </main>
      )}
    </div>
  );
}
