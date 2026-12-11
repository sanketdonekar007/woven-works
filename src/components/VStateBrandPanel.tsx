/**
 * vState animated panel for the sign-in screen.
 *
 * Filing & compliance card collage over a light-to-blue gradient, with a
 * live task stack. One ~12 s loop:
 *   certificate fills → signature draws → eSign confirms → account rep replies →
 *   cursor clicks "File now" → company card bar fills → task stack advances.
 *
 * - React 18+, no animation library. Styles: ./VStateBrandPanel.module.css
 * - Pauses while scrolled out of view.
 * - Respects prefers-reduced-motion (shows the finished state, no loop, no parallax).
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import styles from "./VStateBrandPanel.module.css";

/* ───────── data ───────── */

export interface FilingTask {
  title: string;
  detail: string;
}

export interface VStateBrandPanelProps {
  headline?: string;
  subhead?: string;
  /** Items that cycle through the bottom task stack. */
  tasks?: FilingTask[];
  className?: string;
}

const DEFAULT_TASKS: FilingTask[] = [
  { title: "Name availability check", detail: "Northwind LLC · Delaware" },
  { title: "Certificate of formation", detail: "Submitted to Delaware" },
  { title: "EIN application", detail: "IRS · Form SS-4" },
  { title: "Signed document", detail: "Received from the client" },
  { title: "Registered agent", detail: "Delaware · renewed for 1 year" },
  { title: "Annual report", detail: "Delaware · ready to file" },
  { title: "Operating agreement", detail: "Signed by 2 members" },
];

const REP_ANSWER = "Yes. Every Delaware LLC needs one. Ours is $99 a year.";
const STAGE_W = 560;
const STAGE_H = 420;
const ROW_H = 66;
const CURSOR_HOME = { x: 540, y: 440 };

interface TaskRow extends FilingTask {
  id: number;
  working: boolean;
  entering: boolean;
}

interface CursorState {
  x: number;
  y: number;
  pressed: boolean;
}

/* ───────── helpers ───────── */

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Promise-based delay that rejects when the signal aborts. */
function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("aborted", "AbortError"));
    const t = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(t);
        reject(new DOMException("aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

/* ───────── component ───────── */

export function VStateBrandPanel({
  headline = "File, sign and stay compliant in one place.",
  subhead = "Form your company, track every state filing and see what is due next.",
  tasks = DEFAULT_TASKS,
  className,
}: VStateBrandPanelProps) {
  const reduced = usePrefersReducedMotion();

  const panelRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sigRef = useRef<SVGPathElement>(null);
  const fileNowRef = useRef<HTMLSpanElement>(null);
  const companyRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(false);
  const [scale, setScale] = useState(1);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [sigLength, setSigLength] = useState(400);

  const [logoAdded, setLogoAdded] = useState(false);
  const [docFilled, setDocFilled] = useState(false);
  const [signed, setSigned] = useState(false);
  const [esignDone, setEsignDone] = useState(false);
  const [botText, setBotText] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [companyFiled, setCompanyFiled] = useState(false);
  const [cursor, setCursor] = useState<CursorState>({ ...CURSOR_HOME, pressed: false });
  const [ripple, setRipple] = useState(0);

  /* task stack: newest (working) first */
  const nextTask = useRef(3);
  const [rows, setRows] = useState<TaskRow[]>(() =>
    [2, 1, 0].map((i) => ({
      ...tasks[i % tasks.length],
      id: i,
      working: i === 2,
      entering: false,
    })),
  );

  /* fit the 560×420 collage into whatever space the panel gives it */
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const fit = () => {
      const w = wrap.clientWidth - 24;
      const h = wrap.clientHeight - 26;
      setScale(Math.max(0.5, Math.min(1.05, w / STAGE_W, h / STAGE_H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (sigRef.current) setSigLength(Math.ceil(sigRef.current.getTotalLength()));
  }, []);

  /* cursor target in stage coordinates (undoes the stage scale) */
  const pointAt = useCallback(
    (el: HTMLElement | null, dx = 0, dy = 0) => {
      const stage = stageRef.current;
      if (!el || !stage) return;
      const s = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setCursor((c) => ({
        ...c,
        x: (r.left - s.left) / scale + r.width / scale / 2 + dx,
        y: (r.top - s.top) / scale + r.height / scale / 2 + dy,
      }));
    },
    [scale],
  );
  const pointAtRef = useRef(pointAt);
  pointAtRef.current = pointAt;

  const finishTopAndPush = useCallback(() => {
    const i = nextTask.current++;
    setRows((prev) => {
      const done = prev.map((r, k) => (k === 0 ? { ...r, working: false } : r));
      const fresh: TaskRow = { ...tasks[i % tasks.length], id: i, working: true, entering: true };
      return [fresh, ...done].slice(0, 4); // 4th row fades out, then drops on the next push
    });
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setRows((prev) => prev.map((r) => (r.entering ? { ...r, entering: false } : r))),
      ),
    );
  }, [tasks]);

  /* only animate while on screen */
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(panel);
    return () => io.disconnect();
  }, []);

  /* main loop */
  useEffect(() => {
    if (reduced) {
      setDocFilled(true);
      setSigned(true);
      setEsignDone(true);
      setScheduled(true);
      setCompanyFiled(true);
      setBotText(REP_ANSWER);
      return;
    }
    if (!inView) return;
    const ctrl = new AbortController();
    const { signal } = ctrl;
    const wait = (ms: number) => sleep(ms, signal);

    const typeAnswer = async () => {
      setBotText("");
      for (let i = 1; i <= REP_ANSWER.length; i++) {
        setBotText(REP_ANSWER.slice(0, i));
        await wait(28);
      }
    };

    const run = async () => {
      for (;;) {
        setDocFilled(false);
        setSigned(false);
        setEsignDone(false);
        setScheduled(false);
        setCompanyFiled(false);
        setCursor({ ...CURSOR_HOME, pressed: false });
        await wait(500);

        setDocFilled(true);
        await wait(900);
        finishTopAndPush();
        await wait(400);

        setSigned(true);
        await wait(1900);
        setEsignDone(true);
        await wait(500);
        finishTopAndPush();

        void typeAnswer().catch(() => {});
        await wait(1900);

        pointAtRef.current(fileNowRef.current, 6, 6);
        await wait(1200);
        setCursor((c) => ({ ...c, pressed: true }));
        setRipple((n) => n + 1);
        await wait(180);
        setCursor((c) => ({ ...c, pressed: false }));
        setScheduled(true);
        await wait(700);
        finishTopAndPush();

        pointAtRef.current(companyRef.current, 30, 40);
        await wait(900);
        setCompanyFiled(true);
        await wait(1600);
        finishTopAndPush();
        await wait(1800);
      }
    };

    run().catch((e: unknown) => {
      if (!(e instanceof DOMException && e.name === "AbortError")) throw e;
    });
    return () => ctrl.abort();
  }, [reduced, inView, finishTopAndPush]);

  /* mouse parallax */
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduced || !panelRef.current) return;
    const r = panelRef.current.getBoundingClientRect();
    setParallax({
      x: ((e.clientX - r.left) / r.width - 0.5) * -2,
      y: ((e.clientY - r.top) / r.height - 0.5) * -2,
    });
  };

  const stageStyle = {
    "--s": scale,
    "--mx": parallax.x,
    "--my": parallax.y,
  } as CSSProperties;

  const bob = (dur: string, delay = "0s") => ({ "--bd": dur, "--bdl": delay }) as CSSProperties;

  return (
    <section
      ref={panelRef}
      className={cx(styles.panel, className)}
      aria-label="vState Filings"
      onPointerMove={onPointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
    >
      <div className={cx(styles.glow, styles.glowA)} />
      <div className={cx(styles.glow, styles.glowB)} />

      <header className={styles.head}>
        <img className={styles.mark} src="/vstate/logo.png" alt="vState Filings" />
        <div className={styles.title}>{headline}</div>
        <div className={styles.sub}>{subhead}</div>
      </header>

      <div ref={wrapRef} className={styles.stageWrap}>
        <div ref={stageRef} className={styles.stage} style={stageStyle}>
          {/* certificate */}
          <div className={cx(styles.card, styles.doc, docFilled && styles.docFilled)}>
            <div className={styles.in} style={bob("8s")}>
              <div className={styles.lbl}>Delaware · LLC</div>
              <div className={styles.docTitle}>Certificate of formation</div>
              <div className={cx(styles.sk, styles.skHl)} style={{ width: "72%" }} />
              <div className={styles.row2}><div className={styles.sk} /><div className={styles.sk} /></div>
              <div className={styles.sk} />
              <div className={styles.row2}><div className={styles.sk} /><div className={styles.sk} /></div>
              <div className={styles.sk} style={{ width: "86%" }} />
              <div className={styles.sk} style={{ width: "64%" }} />
              <div className={styles.stamp}>Filed</div>
            </div>
          </div>

          {/* add logo */}
          <button
            type="button"
            className={cx(styles.card, styles.addLogo, logoAdded && styles.hasLogo)}
            aria-label={logoAdded ? "Remove company logo" : "Add company logo"}
            onClick={() => setLogoAdded((v) => !v)}
          >
            <div className={styles.in} style={bob("6s", "-1s")}>
              {logoAdded ? (
                <span className={styles.logo}><span />Northwind</span>
              ) : (
                <span>Add logo</span>
              )}
            </div>
          </button>

          {/* message pill */}
          <div className={cx(styles.card, styles.ask)}>
            <div className={styles.in} style={bob("6.5s", "-2s")}>
              <svg className={styles.spark} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.5l1.9 6.1 6.1 1.9-6.1 1.9L12 18.5l-1.9-6.1L4 10.5l6.1-1.9z" />
                <path d="M19 15l.7 2.1 2.1.7-2.1.7L19 20.6l-.7-2.1-2.1-.7 2.1-.7z" />
              </svg>
              Message your rep
            </div>
          </div>

          {/* chat */}
          <div className={cx(styles.card, styles.chat)}>
            <div className={styles.in} style={bob("9s", "-3s")}>
              <div className={styles.chatHead}>Alex Morgan <small>Account rep</small></div>
              <div className={cx(styles.msg, styles.msgMe)}>Do I need a registered agent in Delaware?</div>
              <div className={cx(styles.msg, styles.msgBot)}>
                {botText}
                {!reduced && <span className={styles.caret} />}
              </div>
              <div className={styles.askInput}>Write a message <b>↑</b></div>
            </div>
          </div>

          {/* signature */}
          <div
            className={cx(styles.card, styles.sign, signed && styles.signDrawn)}
            style={{ "--len": sigLength } as CSSProperties}
          >
            <div className={styles.in} style={bob("7.5s", "-1.5s")}>
              <div className={styles.frame}><i /><i /><i /><i /></div>
              <svg viewBox="0 0 140 60" aria-hidden="true">
                <path
                  ref={sigRef}
                  d="M6 44c6-14 12-28 18-30 4-1 2 12-2 20-3 6-6 9-3 4 4-7 9-14 13-14 3 0-1 10 2 10 3 0 6-9 9-9 2 0 0 8 3 8 4 0 9-12 14-26 1-3 2 2 1 6-3 14-7 30-13 32-5 2-3-8 4-12 9-6 22-6 30-9 6-2 10-6 14-6 4 0 0 6 3 6 3 0 7-4 11-6"
                />
              </svg>
            </div>
          </div>

          <div className={cx(styles.card, styles.esign, esignDone && styles.esignDone)}>
            <div className={styles.in} style={bob("7.5s", "-1.5s")}>
              <svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true">
                <path d="M2 14l3-3m0 3l-3-3M8 15c2-6 4-12 6-12 2 0-1 8 1 8s3-3 4-3" fill="none" stroke="#004EEC" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M2 17h3m2 0h3m2 0h3" stroke="#004EEC" strokeWidth="1.4" strokeDasharray="1.5 1.5" />
              </svg>
              eSign {esignDone && <span className={styles.ok}>✓ Signed</span>}
            </div>
          </div>

          {/* company */}
          <div ref={companyRef} className={cx(styles.card, styles.company, companyFiled && styles.companyFiled)}>
            <div className={styles.in} style={bob("8.5s", "-4s")}>
              <div className={styles.coIcon}>▦</div>
              <div className={styles.coName}>Northwind LLC</div>
              <div className={styles.ids}>EIN 12-3456789 · DE 7712345</div>
              <div className={styles.addr}>100 Main Street, Dover, DE 19901</div>
              <div className={styles.bar}><span /><em>Filed ✓</em></div>
            </div>
          </div>

          {/* form an LLC */}
          <div className={cx(styles.card, styles.llc)}>
            <div className={styles.in} style={bob("10s", "-2.5s")}>
              <svg viewBox="0 0 34 34" aria-hidden="true">
                <rect x="5" y="3" width="20" height="26" rx="3" fill="none" stroke="#101828" strokeWidth="2.2" />
                <path d="M10 10h10M10 15h10M10 20h6" stroke="#101828" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="25" cy="25" r="7" fill="#101828" />
                <path d="M25 21.5v7M21.5 25h7" stroke="#F0F5FF" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div className={styles.llcTitle}>Form an<br />LLC</div>
            </div>
          </div>

          {/* annual report */}
          <div className={cx(styles.card, styles.annual)}>
            <div className={styles.in} style={bob("7s", "-3.5s")}>
              <div className={styles.avatar}>DE</div>
              <div className={styles.annualText}>
                <b>Annual report</b>
                <span>{scheduled ? "Files on May 20" : "Delaware · due Jun 1"}</span>
              </div>
              <span ref={fileNowRef} className={cx(styles.btnMini, scheduled && styles.btnMiniOn)}>
                {scheduled ? "Scheduled ✓" : "File now"}
                {ripple > 0 && <span key={ripple} className={styles.ripple} />}
              </span>
            </div>
          </div>

          {/* cursor */}
          {!reduced && (
            <div
              className={cx(styles.cursor, cursor.pressed && styles.cursorPressed)}
              style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 34 34">
                <path d="M6 3l22 12-9.5 2.6L14 27z" fill="#101828" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* task stack */}
      <div className={styles.tasks} aria-hidden="true">
        {rows.map((row, k) => (
          <div
            key={row.id}
            className={cx(styles.task, row.working && styles.taskWorking)}
            style={{
              transform: `translateY(${row.entering ? -ROW_H : k * ROW_H}px)`,
              opacity: row.entering || k > 2 ? 0 : k === 2 ? 0.55 : 1,
            }}
          >
            <div className={styles.orb}><i /></div>
            <div className={styles.taskText}>
              <b>{row.title}</b>
              <span>{row.detail}</span>
            </div>
            <div className={styles.status}>{row.working ? "Working…" : "Done"}<i /></div>
          </div>
        ))}
      </div>

      <footer className={styles.foot}>
        <span>© vState Filings</span>
        <span>help@vstatefilings.com</span>
      </footer>
    </section>
  );
}

/** The whole sign-in screen: the form is a picture of the design, so nothing in it accepts input. */
export function VStateSignIn() {
  return (
    <div className={styles.screen}>
      <VStateBrandPanel />
      <div className={styles.formSide} aria-hidden="true">
        <div className={styles.form}>
          <div className={styles.formTitle}>Log in to your account</div>
          <div className={styles.formSub}>Please enter your details to log in.</div>
          <div className={styles.field}>Email<div className={styles.input}>jordan@example.com</div></div>
          <div className={styles.field}>Password<div className={styles.input}>••••••••</div></div>
          <div className={styles.forgot}>Forgot password?</div>
          <div className={styles.submit}>Sign in</div>
          <div className={styles.alt}>Don’t have an account? <b>Sign up</b></div>
        </div>
      </div>
    </div>
  );
}
