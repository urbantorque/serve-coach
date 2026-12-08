import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import '../styles/info.css'
import { Icon } from '../components/primitives'
import { SCORE_ON_SMALL_CLIPS, SCORE_STEADY, accuracyRows, unmeasuredRows, wobbleText } from '../lib/accuracy'
import { deviceNoun } from '../lib/device'
import { ATTRIBUTION, LANDING_CREDIT } from '../lib/figure/modelCredit'
import { INFO_PAGES, INFO_TITLES, pathFor, type InfoPageId } from '../lib/routes'
import { POLICY_DATE, SITE } from '../lib/site'
import { FEATURES, hasPlus } from '../lib/plans'
import { useEntitlement } from '../components/usePlan'
import { FEATURE_COPY, FREE_COPY } from '../lib/planCopy'
import { GATED, PAYMENTS, PRICE_LINE } from '../lib/billing/config'
import { PRICE_LINE_ANNUAL, TRIAL_DAYS } from '../lib/billing/offers'

interface Props {
  page: InfoPageId
  onBack: () => void
  onPage: (page: InfoPageId) => void
  /** To the camera, from the pricing page while nothing is on sale (N7.6). */
  onFilm?: () => void
}

const LEDES: Record<InfoPageId, string> = {
  pricing: PRICE_LINE
    ? 'What stays free, what Plus adds, and what it costs. Your video never leaves your device on either.'
    : 'What stays free and what Plus adds. Your video never leaves your device on either.',
  accuracy: 'What I measure, how reliable each measurement is, how I know, and what I can’t see.',
  privacy: 'Your video never leaves your device. Here is everything I keep, and where it lives.',
  terms: 'What Serve Coach is, what it isn’t, and what you agree to by using it.',
  credits: 'The research, models and tools this app is built on.',
}

/**
 * The pages a visitor reads rather than uses (N6.3): how sure I am, privacy,
 * the terms and the credits. One screen with an address per page. On a laptop
 * the title and the list of pages hold the left pane while the page scrolls on
 * the right, the same pattern as the report; on a phone they stack.
 */
export default function InfoPage({ page, onBack, onPage, onFilm }: Props) {
  // What a search engine reads for this page, while it shows (N6.6): its own
  // description, and its own address as the canonical one where the site has one.
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]')
    const canon = document.querySelector('link[rel="canonical"]')
    const said = meta?.getAttribute('content')
    const was = canon?.getAttribute('href')
    meta?.setAttribute('content', LEDES[page])
    if (canon && SITE.url) canon.setAttribute('href', `${SITE.url}/${page}`)
    return () => {
      if (said) meta?.setAttribute('content', said)
      if (was) canon?.setAttribute('href', was)
    }
  }, [page])
  const go = (p: InfoPageId) => (e: MouseEvent<HTMLAnchorElement>) => {
    // A plain click stays in the app; a modified one opens the address as the browser would.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onPage(p)
  }
  // The page's own headings, held in the left pane beside a long page on a laptop (Summit S1.7).
  const body = useRef<HTMLElement>(null)
  const [heads, setHeads] = useState<{ id: string; text: string }[]>([])
  useEffect(() => {
    const found = [...(body.current?.querySelectorAll('h2') ?? [])].map((h, i) => {
      if (!h.id) h.id = `${page}-${i + 1}`
      return { id: h.id, text: h.textContent ?? '' }
    })
    setHeads(found)
  }, [page])
  const jump = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    const to = document.getElementById(id)
    if (!to) return
    e.preventDefault()
    to.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    to.tabIndex = -1
    to.focus({ preventScroll: true })
  }
  return (
    <div className="screen info">
      <div className="info-side">
        <button className="icon-btn info-back" onClick={onBack} aria-label="Back">
          <Icon name="back" size={22} />
        </button>
        <h1 className="t-display">{INFO_TITLES[page]}</h1>
        <p className="info-lede">{LEDES[page]}</p>
        <nav className="info-nav" aria-label="About Serve Coach">
          {INFO_PAGES.map((p) => (
            <a
              key={p}
              href={pathFor({ kind: 'page', page: p }, import.meta.env.BASE_URL)}
              aria-current={p === page ? 'page' : undefined}
              onClick={go(p)}
            >
              {INFO_TITLES[p]}
            </a>
          ))}
        </nav>
        {heads.length >= 4 && (
          <nav className="info-toc" aria-label="On this page">
            <span className="info-toc-label">On this page</span>
            {heads.map((h) => (
              <a key={h.id} href={`#${h.id}`} onClick={jump(h.id)}>
                {h.text}
              </a>
            ))}
          </nav>
        )}
      </div>
      <article className="info-body" aria-label={INFO_TITLES[page]} ref={body}>
        {page === 'pricing' && <Pricing onFilm={onFilm} />}
        {page === 'accuracy' && <Accuracy onPage={go} />}
        {page === 'privacy' && <Privacy />}
        {page === 'terms' && <Terms onPage={go} />}
        {page === 'credits' && <Credits />}
      </article>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="info-section">
      <h2 className="t-headline">{title}</h2>
      {children}
    </section>
  )
}

type Go = (p: InfoPageId) => (e: MouseEvent<HTMLAnchorElement>) => void

/* ----------------------------------------------------------------- pricing */

function Pricing({ onFilm }: { onFilm?: () => void }) {
  const entitlement = useEntitlement()
  const plus = hasPlus(entitlement)
  return (
    <>
      {!GATED && (
        <Section title="Everything is open for now">
          <p>Every feature on this page is free while Plus isn’t on sale. When it starts, the free column is what stays free.</p>
        </Section>
      )}
      {PAYMENTS !== 'off' && (plus ? <YourPlus until={entitlement.until} /> : <GetPlus />)}
      <div className="tiers">
        <section className="tier" aria-labelledby="plan-free">
          <h2 className="t-headline" id="plan-free">
            Free
          </h2>
          <ul className="tier-list">
            {FREE_COPY.map((line) => (
              <li key={line}>
                <Icon name="check" size={16} />
                {line}
              </li>
            ))}
          </ul>
        </section>
        <section className="tier tier--plus" aria-labelledby="plan-plus">
          <h2 className="t-headline" id="plan-plus">
            Plus
          </h2>
          {PRICE_LINE && <p className="tier-price">{PRICE_LINE}</p>}
          <p className="tier-lede">Everything in free, and:</p>
          <ul className="tier-list">
            {FEATURES.map((f) => (
              <li key={f}>
                <Icon name="lightning" size={16} />
                <span>
                  <strong>{FEATURE_COPY[f].name}.</strong> {FEATURE_COPY[f].line}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {/* One action when there is nothing to buy: the free plan starts by filming. */}
      {onFilm && (PAYMENTS === 'off' || plus) && (
        <button className="btn btn--primary btn--big pricing-film" onClick={onFilm}>
          <Icon name="camera" size={20} />
          Film my serve
        </button>
      )}
      <Section title="On either plan">
        <p>Your video never leaves your device, and nothing about your serve leaves unless you send it.</p>
      </Section>
    </>
  )
}

/** Plus on sale and not held: the price, and the way to Stripe's checkout (N6.5). */
function GetPlus() {
  const [state, setState] = useState<'idle' | 'going' | string>('idle')
  const go = async (plan: 'monthly' | 'annual') => {
    setState('going')
    const { startCheckout } = await import('../lib/billing/client')
    const problem = await startCheckout(plan)
    setState(problem ?? 'going')
  }
  return (
    <section className="plus-act" aria-label="Get Plus">
      {PRICE_LINE && <p className="tier-price">{PRICE_LINE}</p>}
      {/* A trial and a year, only when the owner has set them (F1.1). */}
      {TRIAL_DAYS && <p className="plus-note">The first {TRIAL_DAYS} days are free, and nothing is charged if you cancel before then.</p>}
      <button className="btn btn--primary btn--big btn--full" onClick={() => void go('monthly')} disabled={state === 'going'}>
        <Icon name="lightning" size={20} />
        {state === 'going' ? 'Opening the checkout…' : TRIAL_DAYS ? 'Start the free trial' : 'Get Plus'}
      </button>
      {PRICE_LINE_ANNUAL && (
        <button className="btn btn--ghost btn--full" onClick={() => void go('annual')} disabled={state === 'going'}>
          Pay by the year: {PRICE_LINE_ANNUAL}
        </button>
      )}
      <p className="plus-note">Stripe takes the payment on its own page. Cancel any time, and Plus runs to the end of what you paid for.</p>
      {state !== 'idle' && state !== 'going' && (
        <p className="plus-problem" role="alert">
          {state}
        </p>
      )}
    </section>
  )
}

/** Plus held: until when, Stripe's page to change it, and a way to bring it to another device. */
function YourPlus({ until }: { until?: number }) {
  const [problem, setProblem] = useState<string>()
  const [copied, setCopied] = useState(false)
  const manage = async () => {
    const { manage } = await import('../lib/billing/client')
    setProblem(await manage())
  }
  const share = async () => {
    const { anotherDevice } = await import('../lib/billing/client')
    const link = anotherDevice()
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setProblem('Copying was refused here. Open this page on the other device after paying there instead.')
    }
  }
  return (
    <section className="plus-act plus-act--held" aria-label="Your Plus">
      <p className="plus-held">
        <Icon name="check" size={18} />
        <span>
          You have Plus{until ? `, until ${new Date(until).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}` : ''}. It renews
          by itself until you cancel.
        </span>
      </p>
      <button className="btn btn--ghost btn--full" onClick={() => void manage()}>
        Change your card or cancel
      </button>
      <button className="btn btn--quiet btn--full" onClick={() => void share()}>
        {copied ? 'Link copied. Open it on the other device.' : 'Use Plus on another device'}
      </button>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? 'Link copied. Open it on the other device.' : ''}
      </p>
      {problem && (
        <p className="plus-problem" role="alert">
          {problem}
        </p>
      )}
    </section>
  )
}

/* ---------------------------------------------------------------- accuracy */

function Accuracy({ onPage }: { onPage: Go }) {
  const rows = accuracyRows()
  const ball = unmeasuredRows()
  return (
    <>
      <Section title="The number at the top">
        <p>I compare each graded measurement of your serve with its target range, then combine the areas into one score out of 100.</p>
        <p>
          When I check my test serves again, it moves <strong className="tnum">{SCORE_STEADY}</strong> points or fewer, nine times in ten.
        </p>
        <p>
          On copies of two small, dark real videos, it moved up to{' '}
          <strong className="tnum">{SCORE_ON_SMALL_CLIPS}</strong> points. A change of a few points can come from the
          camera rather than your serve.
        </p>
        <p>No coach or ranking has checked what a score means for a real player. Compare it with your own serves, not anyone else’s.</p>
      </Section>

      <Section title="What I grade, and how reliable it is">
        <p>
          For each measurement: how much it changes when I check the same serve again, and how often an unchanged serve keeps its
          grade.
        </p>
        <ul className="acc-rows">
          {rows.map((r) => (
            <li key={r.id} className="acc-row">
              <h3>{r.label}</h3>
              <dl className="acc-figures">
                <div>
                  <dt>Checked again, it changes by about</dt>
                  <dd className="tnum">{wobbleText(r.unit, r.wobble)}</dd>
                </div>
                <div>
                  <dt>An unchanged serve keeps its grade</dt>
                  <dd className="tnum">{r.keepsGrade} times in 100</dd>
                </div>
                {r.onSmallClips !== undefined && (
                  <div>
                    <dt>On two small, dark public clips</dt>
                    <dd className="tnum">{wobbleText(r.unit, r.onSmallClips)}</dd>
                  </div>
                )}
              </dl>
              {r.hedged && (
                <p className="acc-hedged">
                  My camera can move this one across its whole target, so I show it loosely unless it sits far outside.
                </p>
              )}
              <p className="acc-against">
                <span>Graded against:</span> {r.against}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      {ball.length > 0 && (
        <Section title="Graded, but not yet tested for accuracy">
          <ul className="info-list">
            {ball.map((b) => (
              <li key={b.id}>{b.label}</li>
            ))}
          </ul>
          <p>My test serves come from a sports lab with no ball, so I haven’t tested how reliable these are.</p>
        </Section>
      )}

      <Section title="Shown, never graded">
        <p>Hip and shoulder turn. One camera can’t see them well enough to grade, so I show them and say so.</p>
        <p>Serve speed comes as a likely range, worked out from your racket and body. No radar has checked it.</p>
      </Section>

      <Section title="How I know">
        <p>I checked six serves recorded in a motion capture lab, 240 times each, adding typical phone camera errors every time.</p>
        <p>Each copy goes through the same steps as your video. That shows how much a measurement varies on one serve.</p>
        <p>Besides the lab serves, I use a test serve I built to show each fault on purpose.</p>
        <p>For the ball, I drew the lab serves as videos with a ball on a known path, and read each one twice.</p>
        <p>This doesn’t prove my measurements match the lab. One camera can’t be that accurate, and I don’t claim it is.</p>
        <p>A real camera can be less accurate than my test, so every figure here is the smallest error to expect.</p>
        <p>I also checked two small public videos again, made darker, further away, smaller and a frame later.</p>
        <p>Heights changed most there, because I measure them against your body, which changed too. Those figures need sharper footage to test.</p>
      </Section>

      <Section title="What I can’t see">
        <ul className="info-list">
          <li>Depth. One camera sees a flat picture, so I measure movement toward or away from it less well.</li>
          <li>Slow motion: my figures come from normal-speed video. Slow motion gives me more frames of the swing, which is why I suggest it.</li>
          <li>A racket drop the camera blurs. I can miss it entirely, and I haven’t fixed that yet.</li>
          <li>Your real height. I measure heights against your own body in the picture, never in metres.</li>
        </ul>
        <p>
          When a video isn’t clear enough to measure something, I mark it as unsure or leave it out. The{' '}
          <a href={pathFor({ kind: 'page', page: 'privacy' }, import.meta.env.BASE_URL)} onClick={onPage('privacy')}>
            privacy page
          </a>{' '}
          says where your video goes: nowhere.
        </p>
      </Section>
    </>
  )
}

/* ----------------------------------------------------------------- privacy */

function Privacy() {
  const here = deviceNoun()
  return (
    <>
      <Section title="Your video stays here">
        <p>I check your serve inside this browser, on this {here}. The video never goes to a server, mine or anyone else’s.</p>
        <p>A clip you choose to keep stays in this browser’s own storage, on this {here}.</p>
      </Section>
      <Section title="What I keep, and where">
        <p>Your scores, the joint positions I track and your settings live in this browser, on this {here}.</p>
        <p>Clearing this site’s data in your browser deletes them. A backup file you export stays yours to keep or delete.</p>
      </Section>
      <Section title="What leaves, and when">
        <p>The body tracking files download from this site the first time you check a serve. After that the app works with no signal.</p>
        <p>Nothing about your serve leaves unless you send it yourself: a picture, a clip or a report for your coach.</p>
        <p>A picture or a clip shows a drawn figure, never a photo of you.</p>
      </Section>
      <Section title="No tracking">
        <p>No analytics, no advertising and no cookies that follow you. I don’t know who you are.</p>
      </Section>
      {PAYMENTS !== 'off' && (
        <Section title="If you buy Plus">
          <p>Stripe takes the payment on its own page and keeps your card and email. I never see either.</p>
          <p>This {here} keeps a small file that says when your Plus ends. It holds no name, no email and nothing about a serve.</p>
        </Section>
      )}
      {/* A heading that asks for questions only where there is somewhere to send them (S1.7). */}
      <Section title={SITE.contact ? 'Questions' : 'When this changed'}>
        {SITE.contact && <p>Write to {SITE.contact} about anything on this page.</p>}
        <p className="info-date">Last changed {POLICY_DATE}.</p>
      </Section>
    </>
  )
}

/* ------------------------------------------------------------------- terms */

function Terms({ onPage }: { onPage: Go }) {
  return (
    <>
      <Section title="What this is">
        <p>Serve Coach checks a tennis serve from a video and suggests what to work on. It helps you coach yourself; it doesn’t replace a coach.</p>
        {SITE.operator && <p>{SITE.operator} runs Serve Coach.</p>}
      </Section>
      <Section title="How far to trust it">
        <p>
          Every number comes with how sure I am, and{' '}
          <a href={pathFor({ kind: 'page', page: 'accuracy' }, import.meta.env.BASE_URL)} onClick={onPage('accuracy')}>
            a page of its own
          </a>{' '}
          sets out how I know.
        </p>
        <p>Treat every number as a guide, not a lab measurement or a radar reading.</p>
      </Section>
      <Section title="Look after your body">
        <p>Stop if anything hurts, and see someone qualified about pain. A drill on this app is no answer to an injury.</p>
      </Section>
      <Section title="Your videos and results">
        <p>Your videos and results stay yours, on your own device. You can delete them from your browser at any time.</p>
      </Section>
      <Section title="Fair use">
        <p>Use the app for your own serve, or for someone else’s with their permission. Don’t try to break, copy or resell it.</p>
      </Section>
      {PAYMENTS !== 'off' && (
        <Section title="Plus">
          <p>Plus renews each period until you cancel, at the price the plans page shows before you pay.</p>
          <p>Cancel any time from the plans page. Plus then runs to the end of the period you paid for.</p>
        </Section>
      )}
      <Section title="No guarantee">
        <p>The app comes as it is, with no promise that it suits your purpose.</p>
        <p>As far as the law allows, liability goes no further than what you paid.</p>
      </Section>
      <Section title="Changes">
        <p>The app and these terms can change. A change that matters to you shows in the app before it applies.</p>
        {SITE.contact && <p>Write to {SITE.contact} with any question about these terms.</p>}
        <p className="info-date">Last changed {POLICY_DATE}.</p>
      </Section>
    </>
  )
}

/* ----------------------------------------------------------------- credits */

const CREDITS: { what: string; who: string; licence: string }[] = [
  { what: 'Pose Landmarker', who: 'Google, MediaPipe', licence: 'Apache License 2.0' },
  { what: 'EfficientDet-Lite0, the racket finder', who: 'Google, MediaPipe', licence: 'Apache License 2.0' },
  { what: 'RTMPose-s, the more accurate swing tracker', who: 'OpenMMLab', licence: 'Apache License 2.0' },
  { what: 'MediaPipe Tasks', who: 'Google', licence: 'Apache License 2.0' },
  { what: 'ONNX Runtime Web', who: 'Microsoft', licence: 'MIT License' },
  { what: 'React', who: 'Meta and contributors', licence: 'MIT License' },
  { what: 'Workbox, for working offline', who: 'Google', licence: 'MIT License' },
  { what: 'Archivo, the typeface', who: 'The Archivo Project Authors', licence: 'SIL Open Font License' },
  { what: 'Icons', who: 'Phosphor', licence: 'MIT License' },
]

function Credits() {
  return (
    <>
      <Section title="The model serve">
        <p className="info-cite">{ATTRIBUTION}</p>
      </Section>
      <Section title="The serve on the first screen">
        <p className="info-cite">{LANDING_CREDIT}</p>
      </Section>
      <Section title="Models and tools">
        <ul className="credit-list">
          {CREDITS.map((c) => (
            <li key={c.what}>
              <strong>{c.what}</strong>
              <span>
                {c.who}, {c.licence}
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
