import { useEffect, useReducer, useRef } from "react";
import "./App.css";
import { getAudio } from "./audio";
import {
  ARTS,
  STAGES,
  artSummary,
  buildReport,
  correctCount,
  earnedForStage,
  formatPoints,
  stageMax,
  standings,
} from "./gameData";

const SAVE_KEY = "soz-sanatlari-milyoneri";
const EMPTY_NAMES = ["", "", "", ""];

const initialState = {
  phase: "intro",
  names: [...EMPTY_NAMES],
  stageIndex: 0,
  questionIndex: 0,
  selected: null,
  hiddenIds: [],
  fiftyUsed: false,
  dictUsed: false,
  dictOpen: false,
  records: [],
  muted: false,
  preview: "",
  copied: false,
};

function readSave() {
  try {
    const data = JSON.parse(sessionStorage.getItem(SAVE_KEY) || "null");
    if (!data || data.v !== 2) return null;
    if (!Array.isArray(data.names) || data.names.length !== 4) return null;
    if (!Array.isArray(data.records)) return null;
    if (data.stageIndex < 0 || data.stageIndex > 3) return null;
    if (data.questionIndex < 0 || data.questionIndex > 2) return null;
    const records = data.records.filter(
      (record) =>
        record &&
        Number.isInteger(record.stageIndex) &&
        Number.isInteger(record.questionIndex) &&
        Number.isInteger(record.earned) &&
        typeof record.correct === "boolean" &&
        typeof record.key === "string"
    );
    let phase = data.phase === "reveal" ? "play" : data.phase;
    const allowed = ["intro", "briefing", "play", "explain", "stageEnd", "final"];
    if (!allowed.includes(phase)) return null;
    const key = `${data.stageIndex}-${data.questionIndex}`;
    if (phase === "explain" && !records.some((record) => record.key === key)) {
      phase = "play";
    }
    if (
      phase === "stageEnd" &&
      records.filter((record) => record.stageIndex === data.stageIndex).length < 3
    ) {
      phase = "play";
    }
    if (phase === "final" && records.length < 12) phase = "intro";
    return {
      ...initialState,
      ...data,
      records,
      phase,
      dictOpen: false,
      preview: "",
      copied: false,
      hiddenIds: Array.isArray(data.hiddenIds) ? data.hiddenIds : [],
      names: data.names.map((item) => String(item || "").slice(0, 24)),
    };
  } catch (error) {
    return null;
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "name": {
      const names = state.names.slice();
      names[action.index] = action.name.slice(0, 24);
      return { ...state, names };
    }
    case "mute":
      return { ...state, muted: action.muted, preview: "" };
    case "preview":
      return { ...state, preview: action.preview };
    case "start":
      return { ...state, phase: "briefing", names: action.names, copied: false };
    case "begin":
      return { ...state, phase: "play", selected: null, hiddenIds: [], dictOpen: false };
    case "select":
      if (state.phase !== "play" || state.hiddenIds.includes(action.id)) return state;
      return { ...state, selected: action.id };
    case "fifty":
      if (state.fiftyUsed || state.phase !== "play") return state;
      return {
        ...state,
        fiftyUsed: true,
        hiddenIds: action.hiddenIds,
        selected: action.hiddenIds.includes(state.selected) ? null : state.selected,
      };
    case "dict":
      if (state.dictUsed || state.phase !== "play") return state;
      return { ...state, dictUsed: true, dictOpen: true };
    case "closeDict":
      return { ...state, dictOpen: false };
    case "lock":
      if (state.phase !== "play" || !state.selected) return state;
      return { ...state, phase: "reveal", dictOpen: false };
    case "result":
      if (state.records.some((record) => record.key === action.record.key)) {
        return { ...state, phase: "explain" };
      }
      return { ...state, phase: "explain", records: [...state.records, action.record] };
    case "continue": {
      const lastQuestion = state.questionIndex >= 2;
      if (!lastQuestion) {
        return {
          ...state,
          phase: "play",
          questionIndex: state.questionIndex + 1,
          selected: null,
          hiddenIds: [],
          dictOpen: false,
        };
      }
      return { ...state, phase: "stageEnd", selected: null, hiddenIds: [], dictOpen: false };
    }
    case "nextStage":
      return {
        ...state,
        phase: "briefing",
        stageIndex: state.stageIndex + 1,
        questionIndex: 0,
        selected: null,
        hiddenIds: [],
        fiftyUsed: false,
        dictUsed: false,
        dictOpen: false,
      };
    case "final":
      return { ...state, phase: "final" };
    case "copied":
      return { ...state, copied: true };
    case "reset":
      return { ...initialState, names: [...EMPTY_NAMES], muted: state.muted };
    default:
      return state;
  }
}

function init() {
  return readSave() || initialState;
}

function Crescent({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="30" cy="32" r="16" fill="#f3d48a" />
      <circle cx="38" cy="28" r="13.5" fill="#10284a" />
    </svg>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const continueRef = useRef(null);
  const stage = STAGES[state.stageIndex];
  const question = stage.questions[state.questionIndex];
  const record = state.records.find(
    (item) => item.key === `${state.stageIndex}-${state.questionIndex}`
  );

  useEffect(() => {
    const audio = getAudio();
    audio.setMuted(state.muted);
    if (state.muted || state.phase === "intro") audio.stopMusic();
  }, [state.muted, state.phase]);

  useEffect(() => {
    if (state.phase === "reveal") return;
    sessionStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        v: 2,
        phase: state.phase,
        names: state.names,
        stageIndex: state.stageIndex,
        questionIndex: state.questionIndex,
        selected: state.selected,
        hiddenIds: state.hiddenIds,
        fiftyUsed: state.fiftyUsed,
        dictUsed: state.dictUsed,
        records: state.records,
        muted: state.muted,
      })
    );
  }, [state]);

  useEffect(() => {
    if (state.phase !== "reveal") return undefined;
    const current = STAGES[state.stageIndex].questions[state.questionIndex];
    const selected = state.selected;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    getAudio().playLock();
    const timer = window.setTimeout(() => {
      const correct = selected === current.answer;
      const chosen = current.choices.find((choice) => choice.id === selected);
      const answer = current.choices.find((choice) => choice.id === current.answer);
      if (correct) getAudio().playCorrect();
      else getAudio().playWrong();
      dispatch({
        type: "result",
        record: {
          key: `${state.stageIndex}-${state.questionIndex}`,
          stageIndex: state.stageIndex,
          questionIndex: state.questionIndex,
          art: current.art,
          points: current.points,
          earned: correct ? current.points : 0,
          correct,
          chosenId: selected,
          chosenText: chosen ? chosen.text : "—",
          answerId: current.answer,
          answerText: answer.text,
          sentence: current.sentence || answer.text,
        },
      });
    }, reduceMotion ? 400 : 2000);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.stageIndex, state.questionIndex, state.selected]);

  useEffect(() => {
    if (state.phase === "explain" || state.phase === "stageEnd" || state.phase === "final") {
      continueRef.current?.focus();
    }
  }, [state.phase, state.stageIndex, state.questionIndex]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape" && state.dictOpen) {
        dispatch({ type: "closeDict" });
        return;
      }
      if (state.phase !== "play" || state.dictOpen) return;
      if (event.target instanceof HTMLInputElement) return;
      const map = { a: "A", b: "B", c: "C", d: "D", 1: "A", 2: "B", 3: "C", 4: "D" };
      const id = map[event.key.toLowerCase()];
      if (id && !state.hiddenIds.includes(id)) {
        event.preventDefault();
        if (state.selected !== id) getAudio().playTick();
        dispatch({ type: "select", id });
      }
      if (event.key === "Enter" && state.selected) {
        event.preventDefault();
        dispatch({ type: "lock" });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.dictOpen, state.hiddenIds, state.selected]);

  function startGame() {
    const names = state.names.map((item) => item.trim());
    if (names.some((item) => item.length < 2)) return;
    const audio = getAudio();
    audio.unlock().then(() => {
      if (!state.muted) audio.startMusic();
    });
    dispatch({ type: "start", names });
  }

  function useFifty() {
    const wrong = question.choices
      .filter((choice) => choice.id !== question.answer)
      .map((choice) => choice.id);
    for (let index = wrong.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [wrong[index], wrong[swap]] = [wrong[swap], wrong[index]];
    }
    getAudio().playTick();
    dispatch({ type: "fifty", hiddenIds: wrong.slice(0, 2) });
  }

  function previewSound(kind) {
    if (state.muted) {
      dispatch({ type: "preview", preview: "muted" });
      return;
    }
    getAudio().unlock();
    if (kind === "correct") getAudio().playCorrect();
    else getAudio().playWrong();
    dispatch({ type: "preview", preview: kind });
  }

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(buildReport(state.names, state.records));
      dispatch({ type: "copied" });
    } catch {
      dispatch({ type: "copied" });
    }
  }

  function resetGame() {
    getAudio().stopMusic();
    sessionStorage.removeItem(SAVE_KEY);
    dispatch({ type: "reset" });
  }

  const contestant = state.names[state.stageIndex] || `${state.stageIndex + 1}. yarışmacı`;

  return (
    <div className="app" data-phase={state.phase}>
      <StudioSet result={state.phase === "explain" && record ? (record.correct ? "correct" : "wrong") : state.phase === "reveal" ? "lock" : ""} />

      <div className="shell">
        {state.phase !== "intro" && (
          <header className="topbar">
            <div className="brand">
              <Crescent />
              <p>
                Bir Hilal Uğruna
                <strong>Söz Sanatları Milyoneri</strong>
              </p>
            </div>
            <div className="top-actions">
              <span className="player-chip">{contestant}</span>
              <button
                type="button"
                className="ghost"
                aria-pressed={state.muted}
                onClick={() => {
                  const next = !state.muted;
                  if (!next && state.phase !== "intro") {
                    getAudio().unlock().then(() => getAudio().startMusic());
                  }
                  dispatch({ type: "mute", muted: next });
                }}
              >
                {state.muted ? "Ses kapalı" : "Ses açık"}
              </button>
            </div>
          </header>
        )}

        {state.phase === "intro" && (
          <Intro
            names={state.names}
            preview={state.preview}
            muted={state.muted}
            onName={(index, name) => dispatch({ type: "name", index, name })}
            onStart={startGame}
            onPreview={previewSound}
            onMute={() => dispatch({ type: "mute", muted: !state.muted })}
          />
        )}

        {state.phase === "briefing" && (
          <Briefing
            stage={stage}
            records={state.records}
            names={state.names}
            contestant={contestant}
            onBegin={() => {
              const audio = getAudio();
              audio.unlock().then(() => {
                if (!state.muted) audio.startMusic();
              });
              dispatch({ type: "begin" });
            }}
          />
        )}

        {(state.phase === "play" || state.phase === "reveal" || state.phase === "explain") && (
          <Play
            state={state}
            stage={stage}
            question={question}
            record={record}
            continueRef={continueRef}
            onSelect={(id) => {
              if (state.selected !== id) getAudio().playTick();
              dispatch({ type: "select", id });
            }}
            onLock={() => dispatch({ type: "lock" })}
            onFifty={useFifty}
            onDict={() => dispatch({ type: "dict" })}
            onContinue={() => dispatch({ type: "continue" })}
            contestant={contestant}
          />
        )}

        {state.phase === "stageEnd" && (
          <StageEnd
            stage={stage}
            stageIndex={state.stageIndex}
            records={state.records}
            continueRef={continueRef}
            onNext={() => dispatch({ type: "nextStage" })}
            onFinal={() => dispatch({ type: "final" })}
            contestant={contestant}
            names={state.names}
          />
        )}

        {state.phase === "final" && (
          <Final
            names={state.names}
            records={state.records}
            copied={state.copied}
            continueRef={continueRef}
            onCopy={copyReport}
            onReset={resetGame}
          />
        )}
      </div>

      {state.dictOpen && (
        <div className="modal-back" onClick={() => dispatch({ type: "closeDict" })}>
          <div
            className="panel modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dict-title"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="eyebrow">Joker</p>
            <h2 id="dict-title">Sözlük</h2>
            <ul>
              {ARTS.map((art) => (
                <li key={art.name}>
                  <strong>{art.name}: </strong>
                  {art.hint}
                </li>
              ))}
            </ul>
            <button type="button" className="primary" onClick={() => dispatch({ type: "closeDict" })}>
              Yarışmaya dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Intro({ names, preview, muted, onName, onStart, onPreview, onMute }) {
  const ready = names.every((item) => item.trim().length >= 2);
  const previewText =
    preview === "correct"
      ? "Doğru cevap sesi çaldı."
      : preview === "wrong"
        ? "Yanlış cevap sesi çaldı."
        : preview === "muted"
          ? "Ses kapalı. Önce sesi aç."
          : "Yarışma başlayınca stüdyo müziği döner. Doğru ve yanlışın sesi ayrıdır.";

  return (
    <section className="panel hero">
      <p className="eyebrow">7. sınıf Türkçe · Bir Hilal Uğruna</p>
      <h1>Söz Sanatları Milyoneri</h1>
      <p className="lede">
        Dört yarışmacı, dört aşama. Her kişi yalnız kendi aşamasını cevaplar. Puanlar
        birbirine eklenmez. Sonda skor tablosu, en çok doğruyu yapanı kazanan ilan eder.
      </p>
      <div className="name-grid">
        {STAGES.map((stage, index) => (
          <label key={stage.id}>
            <span>
              {stage.eyebrow} · {stage.name}
            </span>
            <input
              aria-label={`${stage.eyebrow} yarışmacısı`}
              placeholder={`${index + 1}. yarışmacı`}
              maxLength={24}
              value={names[index]}
              onChange={(event) => onName(index, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onStart();
              }}
            />
          </label>
        ))}
      </div>
      <button type="button" className="primary start-wide" disabled={!ready} onClick={onStart}>
        Yarışmaya başla
      </button>
      <div className="sound-row">
        <button type="button" className="secondary" onClick={() => onPreview("correct")}>
          Doğru sesini dinle
        </button>
        <button type="button" className="secondary" onClick={() => onPreview("wrong")}>
          Yanlış sesini dinle
        </button>
        <button type="button" className="ghost" aria-pressed={muted} onClick={onMute}>
          {muted ? "Sesi aç" : "Sesi kapat"}
        </button>
        <span className="fine">{previewText}</span>
      </div>
      <details className="details">
        <summary>Yarışmadan önce sanatları hatırla</summary>
        <ul>
          {ARTS.map((art) => (
            <li key={art.name}>
              <strong>{art.name}: </strong>
              {art.hint}
            </li>
          ))}
        </ul>
        <p className="fine">
          Cümleler ders kitabından kopyalanmamıştır. Bir Hilal Uğruna temasının söz
          varlığıyla bu oyun için yazılmıştır. Her aşamada Yarı yarıya ve Sözlük jokerin
          birer kez yenilenir. Şıkkı seç, sonra cevabı kilitle.
        </p>
      </details>
    </section>
  );
}

function Briefing({ stage, records, names, contestant, onBegin }) {
  return (
    <section className="panel center-card">
      <p className="eyebrow">{stage.eyebrow} / 4</p>
      <h1>{contestant}</h1>
      <p className="lede">
        {stage.name}. {stage.intro} Bu koltuk {formatPoints(stageMax(stage))} puana kadar
        çıkar ve sıfırdan başlar.
      </p>
      {stage.reminder && <p className="reminder">{stage.reminder}</p>}
      <Vaults records={records} current={stage.id - 1} names={names} />
      <div className="stack-actions">
        <button type="button" className="primary" onClick={onBegin}>
          Aşamaya başla
        </button>
      </div>
    </section>
  );
}

function Play({
  state,
  stage,
  question,
  record,
  continueRef,
  onSelect,
  onLock,
  onFifty,
  onDict,
  onContinue,
  contestant,
}) {
  const compact = question.choices.every((choice) => choice.text.length <= 22);
  const earned = earnedForStage(state.records, state.stageIndex);
  const showing = state.phase === "explain" && record;

  return (
    <div className="play-layout">
      <div className="side">
        <section className="panel scorebox">
          <p className="label">{contestant}</p>
          <strong>{formatPoints(earned)}</strong>
          <span className="fine">Yalnızca bu aşama · tavan {formatPoints(stageMax(stage))}</span>
          <ol className="rungs">
            {stage.questions.map((item, index) => {
              const itemRecord = state.records.find(
                (entry) => entry.stageIndex === state.stageIndex && entry.questionIndex === index
              );
              const rungClass = itemRecord
                ? itemRecord.correct
                  ? "earned"
                  : "missed"
                : index === state.questionIndex
                  ? "current"
                  : "";
              return (
                <li key={item.id} className={`rung ${rungClass}`}>
                  <span>{formatPoints(item.points)}</span>
                  <span>
                    {item.points === 1000000 ? "milyonerlik" : itemRecord?.correct ? "doğru" : itemRecord ? "yanlış" : ""}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="panel vault-card">
          <p className="label">Dört yarışmacı</p>
          <Vaults records={state.records} current={state.stageIndex} names={state.names} />
          <p className="side-note">Doğru cevap yalnız bulunduğu aşamanın kasasına yazılır.</p>
        </section>
      </div>

      <section className="panel studio">
        <div className="studio-head">
          <p className="prompt">{contestant} · {stage.name}</p>
          <span className="fine">
            Soru {state.questionIndex + 1} / 3 · Bu aşama {formatPoints(earned)}
          </span>
        </div>
        {question.sentence ? (
          <>
            <p className="prompt">{question.prompt}</p>
            <blockquote className="sentence">{question.sentence}</blockquote>
          </>
        ) : (
          <h2 className="sentence">{question.prompt}</h2>
        )}
        <div className={`choices ${compact ? "compact" : ""}`}>
          {question.choices.map((choice) => {
            const hidden = state.hiddenIds.includes(choice.id);
            const selected = state.selected === choice.id;
            const correctPick = showing && choice.id === question.answer;
            const wrongPick = showing && selected && !record.correct;
            const inactive = state.phase !== "play" || hidden;
            return (
              <button
                key={choice.id}
                type="button"
                className={`choice ${selected ? "is-selected" : ""} ${correctPick ? "is-correct" : ""} ${wrongPick ? "is-wrong-pick" : ""} ${hidden ? "is-hidden" : ""}`}
                aria-pressed={selected}
                aria-disabled={inactive}
                onClick={() => {
                  if (!inactive) onSelect(choice.id);
                }}
              >
                <span className="letter">{choice.id}</span>
                <span className="choice-text">{hidden ? "—" : choice.text}</span>
              </button>
            );
          })}
        </div>

        {state.phase === "reveal" && (
          <div className="result-banner wait" role="status">
            <h3>Cevap kilitlendi</h3>
            <p className="sound-caption">Kilit sesi çalıyor.</p>
          </div>
        )}

        {showing && (
          <div className={`result-banner ${record.correct ? "good" : "bad"}`} role="status">
            <h3>{record.correct ? "Doğru" : "Yanlış"}</h3>
            <p className="sound-caption">
              {state.muted
                ? "Ses kapalı."
                : record.correct
                  ? "Doğru cevap sesi çaldı."
                  : "Yanlış cevap sesi çaldı."}
            </p>
            <p>{question.explanation}</p>
            {!record.correct && (
              <p>
                Senin şıkkın: {record.chosenId}) {record.chosenText}. Doğru cevap: {record.answerId}) {record.answerText}.
              </p>
            )}
            <p>
              {record.correct
                ? `${formatPoints(record.earned)} puan bu aşamaya yazıldı.`
                : "Bu sorudan puana bir şey yazılmadı."}{" "}
              Aşama puanın: {formatPoints(earned)}.
            </p>
            <button type="button" className="primary" ref={continueRef} onClick={onContinue}>
              {state.questionIndex === 2 ? "Aşama sonucu" : "Sonraki soru"}
            </button>
          </div>
        )}

        {state.phase === "play" && (
          <div className="lock-row">
            <div className="lifelines">
              <button type="button" className="secondary" disabled={state.fiftyUsed} onClick={onFifty}>
                {state.fiftyUsed ? "Yarı yarıya kullanıldı" : "Yarı yarıya"}
              </button>
              <button type="button" className="secondary" disabled={state.dictUsed} onClick={onDict}>
                {state.dictUsed ? "Sözlük kullanıldı" : "Sözlük"}
              </button>
            </div>
            <button type="button" className="primary" disabled={!state.selected} onClick={onLock}>
              {state.selected ? "Cevabı kilitle" : "Önce bir şık seç"}
            </button>
            <p className="fine">Klavyede A-B-C-D ile seç, Enter ile kilitle.</p>
          </div>
        )}
        <div className="sr-only" aria-live="assertive">
          {showing
            ? record.correct
              ? `Doğru. ${record.art}. ${formatPoints(record.earned)} puan.`
              : `Yanlış. Doğru cevap ${record.answerText}.`
            : ""}
        </div>
      </section>
    </div>
  );
}

function StageEnd({ stage, stageIndex, records, continueRef, onNext, onFinal, contestant, names }) {
  const earned = earnedForStage(records, stageIndex);
  const right = correctCount(records, stageIndex);
  const rows = records.filter((record) => record.stageIndex === stageIndex);
  const last = stageIndex === STAGES.length - 1;

  return (
    <section className="panel center-card">
      <p className="eyebrow">{stage.eyebrow} bitti</p>
      <h1>{contestant}</h1>
      <p className="lede">
        {stage.name}: {formatPoints(earned)} / {formatPoints(stageMax(stage))} puan. Doğru
        sayısı: {right} / 3. Bu sonuç diğer yarışmacılara eklenmez.
      </p>
      <ol className="review-list">
        {rows.map((row) => (
          <li key={row.key}>
            <span className={`tag ${row.correct ? "ok" : "no"}`}>
              {row.correct ? "Doğru" : "Yanlış"}
            </span>
            <span>{row.art}</span>
            <b>{formatPoints(row.earned)}</b>
            {!row.correct && (
              <small>
                Senin şıkkın: {row.chosenText}. Doğrusu: {row.answerText}
              </small>
            )}
          </li>
        ))}
      </ol>
      <Vaults records={records} current={stageIndex} names={names} />
      <div className="stack-actions">
        {last ? (
          <button type="button" className="primary" ref={continueRef} onClick={onFinal}>
            Skor tablosu
          </button>
        ) : (
          <button type="button" className="primary" ref={continueRef} onClick={onNext}>
            Sonraki aşama
          </button>
        )}
      </div>
    </section>
  );
}

function Final({ names, records, copied, continueRef, onCopy, onReset }) {
  const arts = artSummary(records);
  const board = standings(names, records);
  const tied = board.winners.length > 1;

  return (
    <section className="panel hero">
      <p className="eyebrow">Skor tablosu</p>
      <h1>{tied ? "Berabere" : board.winners[0].name}</h1>
      <p className="lede">
        {tied
          ? `${board.winners.map((row) => row.name).join(" ve ")} aynı doğru sayısında.`
          : `${board.winners[0].name} kazandı.`}{" "}
        Sıralama doğru sayısına göredir. Her aşamanın puanı yalnız o yarışmacının kasasındadır.
      </p>
      <ol className="scoreboard">
        {board.ranked.map((row, place) => {
          const winner = board.winners.some((item) => item.index === row.index);
          return (
            <li key={row.index} className={winner ? "winner" : ""}>
              <span className="place">{place + 1}</span>
              <span>
                <strong>{row.name}</strong>
                <small>
                  {row.eyebrow} · {row.stage}
                </small>
              </span>
              <b>{row.correct}/3</b>
              <em>{formatPoints(row.earned)}</em>
            </li>
          );
        })}
      </ol>
      <h2>Söz sanatlarına göre</h2>
      <ul className="art-report">
        {arts.map((art) => (
          <li key={art.name}>
            <strong>
              {art.name}: {art.correct}/{art.total}
            </strong>
            {art.correct < art.total && <p className="miss">{art.hint}</p>}
          </li>
        ))}
      </ul>
      <div className="split-actions no-print">
        <button type="button" className="secondary" onClick={onCopy}>
          {copied ? "Karne kopyalandı" : "Karneyi kopyala"}
        </button>
        <button type="button" className="secondary" onClick={() => window.print()}>
          Yazdır
        </button>
        <button type="button" className="primary" ref={continueRef} onClick={onReset}>
          Yeniden oyna
        </button>
      </div>
    </section>
  );
}

function Vaults({ records, current, names }) {
  return (
    <ol className="vaults">
      {STAGES.map((stage, index) => {
        const future = index > current;
        const value = future ? "—" : formatPoints(earnedForStage(records, index));
        return (
          <li key={stage.id} className={`vault ${index === current ? "current" : ""}`}>
            <span>
              {stage.eyebrow}
              <br />
              {names[index] || stage.name}
            </span>
            <b>{value}</b>
          </li>
        );
      })}
    </ol>
  );
}

function StudioSet({ result }) {
  const seats = Array.from({ length: 18 }, (_, index) => index);
  return (
    <div className={`set result-${result || "idle"}`} aria-hidden="true">
      <div className="beam beam-left" />
      <div className="beam beam-right" />
      <div className="audience audience-left">
        {seats.map((seat) => (
          <span key={seat} style={{ animationDelay: `${(seat % 6) * 0.25}s` }} />
        ))}
      </div>
      <div className="audience audience-right">
        {seats.map((seat) => (
          <span key={seat} style={{ animationDelay: `${(seat % 6) * 0.3}s` }} />
        ))}
      </div>
      <div className="screen">
        <div className="screen-ring" />
        <Crescent className="screen-mark" />
      </div>
      <div className="floor-wrap">
        <svg className="floor" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="96" fill="#d7e6ff" />
          <circle cx="100" cy="100" r="78" fill="none" stroke="#2f63ff" strokeWidth="5" />
          <circle cx="100" cy="100" r="58" fill="none" stroke="#2454e6" strokeWidth="3" />
          <circle cx="100" cy="100" r="36" fill="none" stroke="#ff9a1f" strokeWidth="2" />
          <g className="ribbon" fill="none" stroke="#ff9a1f" strokeWidth="5" strokeLinecap="round">
            <path d="M100 18c28 16 42 40 36 62s-28 34-36 52 8 36 0 50" />
            <path d="M100 18c-28 16-42 40-36 62s28 34 36 52-8 36 0 50" />
            <path d="M18 100c16-28 40-42 62-36s34 28 52 36 36-8 50 0" />
            <path d="M18 100c16 28 40 42 62 36s34-28 52-36 36 8 50 0" />
          </g>
        </svg>
      </div>
      <div className="seat seat-left" />
      <div className="seat seat-right" />
    </div>
  );
}
