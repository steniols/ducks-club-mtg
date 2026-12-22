import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { calculateMetagame, calculatePlayerStats, tournaments } from "@/data/tournaments";
import { galleryImages } from "@/data/gallery";
import { duckCardImages } from "@/data/duckCards";
import { duckFaces } from "@/components/rpg/RpgDuckFace";
import {
  playRecapQuack,
  setRecapMusicMuted,
  startRecapMusic,
  stopRecapMusic,
} from "@/components/recap/recapMusic";

const YEAR = tournaments[tournaments.length - 1].year;
const norm = (name: string) => (name === "Bruno" ? "Bruninho" : name);
const short = (month: string) => month.slice(0, 3);

/** Tudo o que a retrospectiva mostra, tirado dos mesmos dados do site. */
function buildRecap() {
  const year = tournaments.filter((t) => t.year === YEAR);
  const stats = calculatePlayerStats();
  const meta = calculateMetagame().sort((a, b) => b.appearances - a.appearances);

  const photoOf = (name: string) =>
    [...year].reverse().find((t) => norm(t.champion) === name && t.championPhoto)?.championPhoto;

  const topTitles = Math.max(...stats.map((p) => p.championships));
  const titleKings = stats
    .filter((p) => p.championships === topTitles)
    .map((p) => ({
      name: p.name,
      photo: photoOf(p.name),
      months: year.filter((t) => norm(t.champion) === p.name).map((t) => t.month),
    }));

  const topPresence = Math.max(...stats.map((p) => p.tournaments));
  const loyal = stats.filter((p) => p.tournaments === topPresence).map((p) => p.name);

  const topDucks = Math.max(...stats.map((p) => p.duckCount));
  const duckKings = stats.filter((p) => p.duckCount === topDucks).map((p) => p.name);

  const unbeaten = year.filter(
    (t) => t.rounds !== undefined && t.players.find((p) => p.name === t.champion)?.points === t.rounds * 3
  );

  return {
    year,
    playerCount: stats.length,
    deckCount: meta.length,
    entries: year.reduce((n, t) => n + t.players.length, 0),
    titleKings,
    topTitles,
    pointsTop: stats.slice(0, 5),
    loyal,
    topPresence,
    unbeaten,
    decks: meta.slice(0, 4),
    duckKings,
    topDucks,
  };
}

type Recap = ReturnType<typeof buildRecap>;

interface Slide {
  id: string;
  seconds: number;
  onEnter?: () => void;
  render: (r: Recap) => ReactNode;
}

/** Atraso em cascata para as animações de entrada. */
const delay = (i: number, base = 0.15) => ({ animationDelay: `${0.25 + i * base}s` });

function Title({ kicker, children }: { kicker?: string; children: ReactNode }) {
  return (
    <div className="rc-rise mb-6 text-center">
      {kicker && <p className="rp-title text-xs tracking-[0.3em] text-[var(--rp-gold)] sm:text-sm">{kicker}</p>}
      <h2 className="mt-1 text-3xl text-[var(--rp-ink)] sm:text-5xl">{children}</h2>
    </div>
  );
}

function CountUp({ to, ms = 1400 }: { to: number; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const run = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{n}</>;
}

function Photo({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  return src ? (
    <img src={src} alt={alt} className={`rp-photo h-full w-full border-[3px] border-[var(--rp-frame)] object-cover ${className}`} />
  ) : (
    <div className={`grid h-full w-full place-items-center border-[3px] border-[var(--rp-frame)] bg-[var(--rp-parch-2)] text-4xl ${className}`}>
      🏆
    </div>
  );
}

function ChampionGrid({ months }: { months: Recap["year"] }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-5">
      {months.map((t, i) => (
        <figure key={t.id} className="rc-pop text-center" style={delay(i, 0.35)}>
          <div className="aspect-[3/4] w-[24vw] max-w-[9.5rem] shadow-[3px_3px_0_rgba(0,0,0,0.4)]">
            <Photo src={t.championPhoto} alt={`Campeão de ${t.month}: ${t.champion}`} />
          </div>
          <figcaption className="mt-1.5 leading-tight">
            <span className="rp-title block text-[0.65rem] tracking-widest text-[var(--rp-gold)] sm:text-xs">
              {t.month.toUpperCase()}
            </span>
            <span className="text-sm text-[var(--rp-ink)] sm:text-lg">{t.champion}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const SLIDES: Slide[] = [
  {
    id: "abertura",
    seconds: 5,
    render: () => (
      <div className="text-center">
        <img src="/ducks-logo.png" alt="" className="rc-bounce mx-auto h-32 w-32 drop-shadow-[3px_3px_0_rgba(0,0,0,0.5)] sm:h-44 sm:w-44" />
        <h1 className="rc-rise mt-6 text-5xl text-[var(--rp-ink)] sm:text-7xl" style={delay(1, 0.4)}>
          Ducks Club
        </h1>
        <p className="rc-rise rp-plate mt-5 text-xl sm:text-3xl" style={delay(2, 0.4)}>
          Retrospectiva <span className="rp-num">{YEAR}</span>
        </p>
      </div>
    ),
  },
  {
    id: "numeros",
    seconds: 6,
    render: (r) => (
      <div>
        <Title kicker="O ANO EM NÚMEROS">Que temporada!</Title>
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {[
            [r.year.length, "torneios"],
            [r.playerCount, "jogadores"],
            [r.deckCount, "decks diferentes"],
            [r.entries, "inscrições"],
          ].map(([n, label], i) => (
            <div key={label} className="rc-pop rp-parch px-4 py-5 text-center sm:px-10" style={delay(i, 0.3)}>
              <p className="rp-num text-5xl text-[var(--rp-gold)] sm:text-7xl">
                <CountUp to={n as number} />
              </p>
              <p className="mt-1 text-base text-[var(--rp-ink-soft)] sm:text-xl">{label}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "campeoes-1",
    seconds: 7,
    render: (r) => (
      <div>
        <Title kicker="CAMPEÕES DO MÊS">Primeiro semestre</Title>
        <ChampionGrid months={r.year.slice(0, 6)} />
      </div>
    ),
  },
  {
    id: "campeoes-2",
    seconds: 7,
    render: (r) => (
      <div>
        <Title kicker="CAMPEÕES DO MÊS">Segundo semestre</Title>
        <ChampionGrid months={r.year.slice(6, 12)} />
      </div>
    ),
  },
  {
    id: "maior-campeao",
    seconds: 7,
    render: (r) => (
      <div>
        <Title kicker={r.titleKings.length > 1 ? "MAIORES CAMPEÕES" : "MAIOR CAMPEÃO DO ANO"}>
          <span className="rp-num">{r.topTitles}</span> títulos
        </Title>
        <div className="flex flex-wrap justify-center gap-8">
          {r.titleKings.map((k, i) => (
            <div key={k.name} className="text-center">
              <div className="rc-pop relative mx-auto aspect-[3/4] w-48 rotate-[-2deg] shadow-[5px_5px_0_rgba(0,0,0,0.45)] sm:w-60" style={delay(i, 0.3)}>
                <Photo src={k.photo} alt={k.name} />
                <span className="rc-pop absolute -right-5 -top-6 text-5xl drop-shadow-[2px_2px_0_rgba(0,0,0,0.5)]" style={delay(i + 2, 0.3)}>
                  👑
                </span>
              </div>
              <p className="rc-rise mt-4 text-4xl text-[var(--rp-ink)] sm:text-5xl" style={delay(i + 1, 0.3)}>
                {k.name}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {k.months.map((m, j) => (
                  <span key={m} className="rc-pop rp-plate !px-2.5 !py-0.5 text-sm" style={delay(j + 3, 0.2)}>
                    {short(m)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "pontos",
    seconds: 7,
    render: (r) => {
      const max = r.pointsTop[0].totalPoints;
      return (
        <div className="w-full max-w-xl">
          <Title kicker="RANKING DO ANO">Quem mais pontuou</Title>
          <ol className="space-y-3">
            {r.pointsTop.map((p, i) => (
              <li key={p.name} className="rc-rise flex items-center gap-3" style={delay(i, 0.25)}>
                <span className="rp-num w-7 text-right text-2xl text-[var(--rp-gold)]">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl text-[var(--rp-ink)] sm:text-2xl">{p.name}</span>
                    <span className="rp-num text-xl text-[var(--rp-ink)] sm:text-2xl">{p.totalPoints}</span>
                  </div>
                  <div className="mt-1 h-4 border-2 border-[var(--rp-wood-dark)] bg-[var(--rp-parch-2)]">
                    <div
                      className="rc-bar h-full bg-[var(--rp-gold)]"
                      style={{ width: `${(p.totalPoints / max) * 100}%`, ...delay(i, 0.25) }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );
    },
  },
  {
    id: "presenca",
    seconds: 6,
    render: (r) => (
      <div className="text-center">
        <Title kicker="PRESENÇA DE FERRO">Nunca faltou</Title>
        <p className="rc-pop rp-num text-8xl text-[var(--rp-gold)] sm:text-9xl" style={delay(1)}>
          {r.topPresence}/{r.year.length}
        </p>
        <p className="rc-rise mt-2 text-lg text-[var(--rp-ink-soft)] sm:text-2xl" style={delay(2)}>
          torneios jogados por
        </p>
        <p className="rc-rise mt-3 text-4xl text-[var(--rp-ink)] sm:text-6xl" style={delay(3)}>
          {r.loyal.join(" & ")}
        </p>
      </div>
    ),
  },
  {
    id: "invictos",
    seconds: 6,
    render: (r) => (
      <div>
        <Title kicker="SEM PERDER UMA RODADA">Campeões invictos</Title>
        <div className="flex flex-wrap justify-center gap-8">
          {r.unbeaten.map((t, i) => (
            <div key={t.id} className="rc-pop text-center" style={delay(i, 0.5)}>
              <div className="aspect-[3/4] w-36 rotate-[2deg] shadow-[4px_4px_0_rgba(0,0,0,0.45)] sm:w-48">
                <Photo src={t.championPhoto} alt={t.champion} />
              </div>
              <p className="mt-3 text-3xl text-[var(--rp-ink)]">{t.champion}</p>
              <p className="rp-title mt-1 inline-block bg-[var(--rp-gold)] px-2 py-0.5 text-sm text-[var(--rp-wood-dark)]">
                {t.month} · <span className="rp-num">{t.rounds}/{t.rounds}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "decks",
    seconds: 6,
    render: (r) => (
      <div className="w-full max-w-xl text-center">
        <Title kicker="DECK MAIS JOGADO">{r.decks[0].deckName}</Title>
        <p className="rc-pop rp-num text-7xl text-[var(--rp-gold)]" style={delay(1)}>
          {r.decks[0].appearances}×
        </p>
        <p className="rc-rise text-lg text-[var(--rp-ink-soft)]" style={delay(2)}>
          na mesa ao longo do ano
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {r.decks.slice(1).map((d, i) => (
            <span key={d.deckName} className="rc-pop rp-parch px-3 py-1.5 text-base sm:text-lg" style={delay(i + 3, 0.25)}>
              {d.deckName} <span className="rp-num text-[var(--rp-gold)]">{d.appearances}×</span>
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "pato",
    seconds: 8,
    onEnter: () => setTimeout(playRecapQuack, 1300),
    render: (r) => (
      <div className="text-center">
        <Title kicker={`${r.topDucks} VEZES O PATO DO MÊS`}>🦆 Pato do Ano 🦆</Title>
        <div className="flex flex-wrap items-end justify-center gap-8">
          {r.duckKings.map((name, i) => {
            const card = duckCardImages[name];
            const face = duckFaces[name];
            return (
              <div key={name} className="text-center">
                <div className="relative mx-auto">
                  {card ? (
                    <img
                      src={card}
                      alt={`Card do pato ${name}`}
                      className="rc-pop mx-auto h-[42vh] max-h-80 rotate-[-3deg] border-[3px] border-[var(--rp-frame)] shadow-[5px_5px_0_rgba(0,0,0,0.45)]"
                      style={delay(i, 0.4)}
                    />
                  ) : face ? (
                    <img src={face} alt={name} className="rc-pop mx-auto h-56" style={delay(i, 0.4)} />
                  ) : null}
                  {card && face && (
                    <img src={face} alt="" className="rc-wobble absolute -bottom-6 -right-10 h-28 sm:h-36" style={delay(i + 3, 0.4)} />
                  )}
                </div>
                <p className="rc-rise mt-5 text-4xl text-[var(--rp-ink)] sm:text-5xl" style={delay(i + 2, 0.4)}>
                  {name}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {r.year.map((t, i) => (
            <span key={t.id} className="rc-pop rp-parch px-2 py-0.5 text-xs sm:text-sm" style={delay(i + 6, 0.12)}>
              {short(t.month)}: {norm(t.duck)}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "galeria",
    seconds: 8,
    render: () => (
      <div className="w-full">
        <Title kicker="OBRIGADO POR CADA SÁBADO">Os patos reunidos</Title>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
          {galleryImages.map((g, i) => (
            <img
              key={g.id}
              src={g.url}
              alt={`Galeria de ${g.month}`}
              className="rc-pop rp-photo aspect-[4/3] w-full border-2 border-[var(--rp-frame)] object-cover"
              style={{ ...delay(i, 0.22), rotate: `${i % 2 ? 1.5 : -1.5}deg` }}
            />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "fim",
    seconds: 0, // último slide: fica na tela
    render: () => (
      <div className="text-center">
        <img src="/ducks-logo.png" alt="" className="rc-bounce mx-auto h-28 w-28 sm:h-36 sm:w-36" />
        <h2 className="rc-rise mt-6 text-4xl text-[var(--rp-ink)] sm:text-6xl" style={delay(1, 0.4)}>
          Até <span className="rp-num">{YEAR + 1}</span>, patos!
        </h2>
        <p className="rc-rise mt-3 text-xl text-[var(--rp-ink-soft)] sm:text-2xl" style={delay(2, 0.4)}>
          Quack! Quack! 🦆
        </p>
      </div>
    ),
  },
];

export default function Recap() {
  const recap = useMemo(buildRecap, []);
  const slides = useMemo(() => SLIDES.filter((s) => s.id !== "invictos" || recap.unbeaten.length > 0), [recap]);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const elapsed = useRef(0);
  const [progress, setProgress] = useState(0);

  const slide = slides[index];
  const last = index === slides.length - 1;

  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(slides.length - 1, to));
      elapsed.current = 0;
      setProgress(0);
      setIndex(next);
    },
    [slides.length]
  );

  useEffect(() => {
    document.documentElement.classList.add("rpg-page");
    return () => {
      document.documentElement.classList.remove("rpg-page");
      stopRecapMusic();
    };
  }, []);

  useEffect(() => {
    if (started) slide.onEnter?.();
  }, [started, slide]);

  // Relógio do slide: avança sozinho quando o tempo dele acaba
  useEffect(() => {
    if (!started || paused || last) return;
    let raf = 0;
    let prev = performance.now();
    const run = (now: number) => {
      elapsed.current += now - prev;
      prev = now;
      const k = elapsed.current / (slide.seconds * 1000);
      if (k >= 1) go(index + 1);
      else {
        setProgress(k);
        raf = requestAnimationFrame(run);
      }
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [started, paused, last, slide, index, go]);

  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, index, go]);

  const start = () => {
    startRecapMusic();
    setRecapMusicMuted(muted);
    setStarted(true);
    go(0);
  };

  const toggleMute = () => {
    setMuted((m) => {
      setRecapMusicMuted(!m);
      return !m;
    });
  };

  const iconBtn =
    "grid h-10 w-10 place-items-center border-2 border-[var(--rp-ink)] bg-[var(--rp-parch)] text-[var(--rp-ink)] shadow-[2px_2px_0_rgba(0,0,0,0.5)] hover:brightness-110";

  return (
    <div className="rpg rp-dark relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* Barras de progresso estilo "stories" */}
      {started && (
        <div className="relative z-20 flex gap-1 px-3 pt-3" aria-hidden="true">
          {slides.map((s, i) => (
            <div key={s.id} className="h-1.5 flex-1 overflow-hidden border border-[var(--rp-wood-dark)] bg-black/40">
              <div
                className="h-full bg-[var(--rp-gold)]"
                style={{ width: i < index ? "100%" : i === index ? `${last ? 100 : progress * 100}%` : "0%" }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="relative z-20 flex justify-end gap-2 px-3 pt-3">
        {started && (
          <>
            <button type="button" className={iconBtn} onClick={toggleMute} aria-label={muted ? "Ligar música" : "Desligar música"}>
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            {!last && (
              <button type="button" className={iconBtn} onClick={() => setPaused((p) => !p)} aria-label={paused ? "Continuar" : "Pausar"}>
                {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </button>
            )}
          </>
        )}
        <Link href="/" className={iconBtn} aria-label="Voltar ao site">
          <X className="h-5 w-5" />
        </Link>
      </div>

      {!started ? (
        <div className="flex flex-1 flex-col items-center justify-center px-4 pb-16 text-center">
          <img src="/ducks-logo.png" alt="" className="rc-bounce h-28 w-28 sm:h-36 sm:w-36" />
          <h1 className="mt-5 text-4xl text-[var(--rp-ink)] sm:text-6xl">
            Retrospectiva <span className="rp-num">{YEAR}</span>
          </h1>
          <p className="mt-2 text-lg text-[var(--rp-ink-soft)]">O ano do Ducks Club em pouco mais de um minuto.</p>
          <button type="button" onClick={start} className="rp-btn mt-8 !px-6 !py-3 text-xl">
            <Play className="h-6 w-6" aria-hidden="true" /> Começar (com som)
          </button>
        </div>
      ) : (
        <>
          {/* Toque na esquerda volta, no resto avança */}
          <button type="button" aria-label="Slide anterior" className="absolute inset-y-0 left-0 z-10 w-1/4" onClick={() => go(index - 1)} />
          {!last && (
            <button type="button" aria-label="Próximo slide" className="absolute inset-y-0 right-0 z-10 w-3/4" onClick={() => go(index + 1)} />
          )}

          <main key={slide.id} className="flex flex-1 items-center justify-center px-4 pb-10 pt-4 sm:px-8" aria-live="polite">
            {slide.render(recap)}
          </main>

          {last && (
            <div className="relative z-20 flex justify-center gap-3 pb-10">
              <button type="button" className="rp-btn" onClick={() => go(0)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Ver de novo
              </button>
              <Link href="/" className="rp-btn">
                Voltar ao site
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
