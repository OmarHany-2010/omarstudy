import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpenText,
  CheckCircle2,
  ChevronRight,
  Clock3,
  GraduationCap,
  Menu,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { questionBank } from "@/data/questions";
import { satDomains } from "@/data/satDomains";

type Saved = {
  seen: number[];
  correct: number;
  answers: Record<number, string>;
};

const empty: Saved = { seen: [], correct: 0, answers: {} };
const STORAGE_KEY = "omar-study-progress-v2";
const bank = questionBank;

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
  const [menuOpen, setMenuOpen] = useState(false);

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
      element.style.setProperty("--reveal-delay", Math.min(index, 4) * 70 + "ms");
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -38px 0px" });
    revealTargets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const accuracy = saved.seen.length ? Math.round((100 * saved.correct) / saved.seen.length) : null;
  const progress = Math.min(100, Math.round((100 * saved.seen.length) / bank.length));
  const completedSkills = new Set(saved.seen.map((index) => bank[index]?.skill).filter(Boolean)).size;
  const totalSkills = new Set(bank.map((question) => question.skill)).size;

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Omar Study home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><BookOpenText size={21} /></span>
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
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={"topnav" + (menuOpen ? " topnav-open" : "")} aria-label="Main navigation">
          <a className="nav-link nav-link-active" href="#overview" onClick={() => setMenuOpen(false)}>Overview</a>
          <a className="nav-link" href="#domains" onClick={() => setMenuOpen(false)}>SAT domains</a>
          <a className="nav-link" href="/tests" onClick={() => setMenuOpen(false)}>Practice tests</a>
          <a className="nav-link" href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a className="topnav-cta" href="/practice" onClick={() => setMenuOpen(false)}>Start practicing <ArrowRight size={16} /></a>
        </nav>
      </header>

      <main id="overview">
        <section data-reveal className="dashboard-hero">
          <div className="dashboard-hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR SAT STUDY SPACE</div>
            <h1>Study with a plan.<br /><em>Grow with every question.</em></h1>
            <p>Choose a Reading &amp; Writing domain, practise at your own pace, and understand the reasoning behind every answer.</p>
            <div className="hero-actions">
              <a href="#domains" className="primary-button">Go to practice room <ArrowRight size={17} /></a>
              <a href="#domains" className="secondary-button">Explore the domains <ChevronRight size={16} /></a>
              <a href="/tests" className="secondary-button">Full practice tests <ArrowRight size={16} /></a>
            </div>
            <div className="hero-trust-row">
              <span><CheckCircle2 size={15} /> {bank.length.toLocaleString()} practice questions</span>
              <span><CheckCircle2 size={15} /> 4 SAT domains</span>
              <span><CheckCircle2 size={15} /> No account required</span>
            </div>
          </div>
          <div className="dashboard-hero-panel">
            <div className="hero-panel-top">
              <div><span className="panel-kicker">YOUR LEARNING SNAPSHOT</span><strong>Keep your momentum.</strong></div>
              <span className="panel-icon"><BarChart3 size={19} /></span>
            </div>
            <div className="hero-stats-grid">
              <div className="hero-stat">
                <span>QUESTIONS TRIED</span>
                <strong>{saved.seen.length}</strong>
              </div>
              <div className="hero-stat">
                <span>ACCURACY</span>
                <strong>{accuracy === null ? "—" : accuracy + "%"}</strong>
              </div>
            </div>
            <div className="hero-progress-copy"><span>Question bank progress</span><strong>{saved.seen.length ? progress + "%" : "Not started"}</strong></div>
            <div className="hero-progress-track"><span style={{ width: progress + "%" }} /></div>
            <div className="hero-panel-foot">
              <span><Target size={15} /> {completedSkills} of {totalSkills} skills explored</span>
              <span><Clock3 size={15} /> Self-paced</span>
            </div>
          </div>
        </section>

        <section data-reveal className="dashboard-content" id="domains">
          <div className="section-heading-row">
            <div>
              <div className="section-label">YOUR LEARNING ROADMAP</div>
              <h2>What would you like to work on?</h2>
              <p>Start with one of the four SAT Reading &amp; Writing domains.</p>
            </div>
            <div className="question-bank-pill"><BookOpenText size={17} /><strong>{bank.length.toLocaleString()}</strong><span>questions available</span></div>
          </div>

          <div data-reveal className="domain-grid">
            {satDomains.map((domain, index) => {
              const questions = bank.filter((question) => (domain.skills as readonly string[]).includes(question.skill));
              const attempted = bank.reduce((count, question, questionIndex) => count + ((domain.skills as readonly string[]).includes(question.skill) && saved.seen.includes(questionIndex) ? 1 : 0), 0);
              const domainProgress = questions.length ? Math.round((100 * attempted) / questions.length) : 0;
              return (
                <article className="domain-card" key={domain.id}>
                  <div className="domain-card-top">
                    <span className={"domain-number domain-number-" + (index + 1)}>0{index + 1}</span>
                    <span className="domain-question-count">{questions.length} questions</span>
                  </div>
                  <h3>{domain.name}</h3>
                  <p>{domain.description}</p>
                  <div className="domain-skills">
                    {domain.skills.map((skill) => <span key={skill}>{skill}</span>)}
                  </div>
                  <div className="domain-progress-copy"><span>{attempted} of {questions.length} attempted</span><strong>{domainProgress}%</strong></div>
                  <div className="domain-progress-track"><span style={{ width: domainProgress + "%" }} /></div>
                  <a className="domain-link" href={"/practice?domain=" + domain.id}>
                    Practice this domain <ArrowRight size={16} />
                  </a>
                </article>
              );
            })}
          </div>

          <div data-reveal className="dashboard-bottom-grid">
            <section className="continue-card">
              <div className="continue-card-icon"><GraduationCap size={22} /></div>
              <div className="continue-card-copy">
                <span className="section-label">YOUR NEXT STEP</span>
                <h3>{saved.seen.length ? "Ready for another question?" : "Start with one focused question."}</h3>
                <p>{saved.seen.length ? "Pick up your practice again. Your progress is saved in this browser." : "Choose a domain above or jump straight into the practice room."}</p>
                <a className="primary-button" href="/practice">Open practice room <ArrowRight size={16} /></a>
              </div>
            </section>
            <section className="how-card">
              <div className="section-label">A SIMPLE STUDY ROUTINE</div>
              <h3>Learn in three steps.</h3>
              <div className="study-step"><span>01</span><div><strong>Choose a skill</strong><p>Focus on one area at a time.</p></div></div>
              <div className="study-step"><span>02</span><div><strong>Answer with evidence</strong><p>Use the passage to support your choice.</p></div></div>
              <div className="study-step"><span>03</span><div><strong>Review the reasoning</strong><p>Learn why each option works or misses.</p></div></div>
            </section>
          </div>
        </section>

        <section data-reveal className="about-section" id="about">
          <div className="about-intro">
            <span className="section-label">A NOTE FROM THE CREATOR</span>
            <h2>Practice should<br /><em>make sense.</em></h2>
            <p>Good practice is more than picking a letter. It is learning to see the evidence and explain your choice.</p>
            <a href="/practice" className="text-link">Explore the practice room <ArrowRight size={15} /></a>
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
            <div className="about-signoff">Keep asking why. <Sparkles size={14} /></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="/">omar<span>study</span></a>
        <span>Thoughtful practice for SAT Reading &amp; Writing.</span>
        <a className="back-top" href="#overview">Back to top ↑</a>
      </footer>
    </div>
  );
}
