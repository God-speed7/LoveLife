import React, { useEffect, useMemo, useRef, useState } from "react";

const foodOptions = [
  { name: "Burger", icon: "🍔" },
  { name: "Pizza", icon: "🍕" },
  { name: "Chatpate", icon: "🥗" },
  { name: "Momo", icon: "🥟" },
  { name: "Chowmein", icon: "🍜" },
];

const activityOptions = [
  { name: "Hills", icon: "⛰️" },
  { name: "Movie", icon: "🎬" },
  { name: "Dance", icon: "💃" },
  { name: "Swimming", icon: "🏊" },
  { name: "Long drive", icon: "🚗" },
  { name: "Cafe date", icon: "☕" },
];

const randomBetween = (min, max) => Math.random() * (max - min) + min;
const ownerEmail = "ayushkarmacharya3@gmail.com";
const savedPlanKey = "romantic-date-plan";

function buildPlan({ date, time, food, activity }) {
  return {
    date,
    time,
    food,
    activity,
    savedAt: new Date().toISOString(),
  };
}

function FloatingHearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => ({
        id: index,
        left: `${randomBetween(2, 98)}%`,
        size: `${randomBetween(14, 34)}px`,
        delay: `${randomBetween(-12, 0)}s`,
        duration: `${randomBetween(8, 17)}s`,
        drift: `${randomBetween(-54, 54)}px`,
      })),
    []
  );

  return (
    <div className="floating-hearts" aria-hidden="true">
      {hearts.map((heart) => (
        <span
          key={heart.id}
          className="heart-float"
          style={{
            "--left": heart.left,
            "--size": heart.size,
            "--delay": heart.delay,
            "--duration": heart.duration,
            "--drift": heart.drift,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 80 }, (_, index) => ({
        id: index,
        x: `${randomBetween(0, 100)}vw`,
        delay: `${randomBetween(0, 1.8)}s`,
        duration: `${randomBetween(2.4, 4.8)}s`,
        rotate: `${randomBetween(160, 780)}deg`,
        color: ["#ff5d8f", "#ffd166", "#8bd3dd", "#cdb4db", "#b8f7d4"][index % 5],
      })),
    []
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={{
            "--x": piece.x,
            "--delay": piece.delay,
            "--duration": piece.duration,
            "--rotate": piece.rotate,
            "--color": piece.color,
          }}
        />
      ))}
    </div>
  );
}

function PageShell({ children, compact = false }) {
  return (
    <main className={`app-shell ${compact ? "app-shell-compact" : ""}`}>
      <FloatingHearts />
      <section className="panel">{children}</section>
    </main>
  );
}

function ProgressDots({ page }) {
  return (
    <div className="progress-dots" aria-label={`Step ${page} of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index + 1 <= page ? "active" : ""} />
      ))}
    </div>
  );
}

function InvitePage({ onYes }) {
  const [attempts, setAttempts] = useState(0);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  const [isNoFree, setIsNoFree] = useState(false);
  const stageRef = useRef(null);
  const noButtonRef = useRef(null);
  const moveLockRef = useRef(false);
  const hidden = attempts >= 8;

  const moveNoButton = () => {
    if (hidden || moveLockRef.current) return;

    const stage = stageRef.current;
    const button = noButtonRef.current;
    if (!stage || !button) return;

    moveLockRef.current = true;
    window.setTimeout(() => {
      moveLockRef.current = false;
    }, 230);

    const stageRect = stage.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const padding = 12;
    const maxX = Math.max(stageRect.width - buttonRect.width - padding, padding);
    const maxY = Math.max(stageRect.height - buttonRect.height - padding, padding);

    setAttempts((current) => Math.min(current + 1, 8));
    setIsNoFree(true);
    setNoPosition({
      x: randomBetween(padding, maxX),
      y: randomBetween(padding, maxY),
    });
  };

  useEffect(() => {
    const onPointerMove = (event) => {
      const button = noButtonRef.current;
      if (!button || hidden) return;

      const rect = button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);

      if (distance < 132) {
        moveNoButton();
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [hidden]);

  const blockNo = (event) => {
    event.preventDefault();
    event.stopPropagation();
    moveNoButton();
  };

  return (
    <PageShell>
      <ProgressDots page={1} />
      <p className="eyebrow">just one tiny question</p>
      <h1>Will you go on a date with me?</h1>
      <p className="subcopy">Choose carefully. One button is clearly the romantic one.</p>

      <div className="runaway-stage" ref={stageRef}>
        <button className="primary-button yes-button" type="button" onClick={onYes}>
          Yes
        </button>

        {!hidden && (
          <button
            ref={noButtonRef}
            className={`no-button ${isNoFree ? "is-free" : ""}`}
            type="button"
            onMouseEnter={moveNoButton}
            onPointerDown={blockNo}
            onClick={blockNo}
            style={
              isNoFree
                ? {
                    left: noPosition.x,
                    top: noPosition.y,
                    transform: `scale(${Math.max(0.18, 1 - attempts * 0.12)}) rotate(-4deg)`,
                  }
                : { transform: `scale(${Math.max(0.18, 1 - attempts * 0.12)})` }
            }
          >
            No
          </button>
        )}
      </div>

      {hidden && <p className="tiny-note">The No button got shy and vanished.</p>}
    </PageShell>
  );
}

function CelebrationPage({ onNext }) {
  return (
    <PageShell>
      <Confetti />
      <ProgressDots page={2} />
      <div className="celebration-icon">💖</div>
      <h1>Yay! I knew you'd say yes ❤️</h1>
      <p className="subcopy">This is already my favorite plan.</p>
      <button className="primary-button" type="button" onClick={onNext}>
        Next
      </button>
    </PageShell>
  );
}

function DatePage({ date, time, onDateChange, onTimeChange, onNext }) {
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    if (!date || !time) {
      setMessage("Pick both a date and a time, cutie 💗");
      return;
    }

    setMessage("");
    onNext();
  };

  return (
    <PageShell compact>
      <ProgressDots page={3} />
      <p className="eyebrow">calendar time</p>
      <h1>When are you free?</h1>

      <div className="form-grid">
        <label className="input-card">
          <span>Date</span>
          <input className="pink-input" type="date" value={date} onChange={(event) => onDateChange(event.target.value)} />
        </label>

        <label className="input-card">
          <span>Time</span>
          <input className="pink-input" type="time" value={time} onChange={(event) => onTimeChange(event.target.value)} />
        </label>
      </div>

      {message && <p className="validation-message">{message}</p>}

      <button className="primary-button" type="button" onClick={handleSubmit}>
        Select the date
      </button>
    </PageShell>
  );
}

function OptionCard({ option, selected, onClick }) {
  return (
    <button className={`option-card ${selected ? "selected" : ""}`} type="button" onClick={onClick}>
      <span className="option-icon">{option.icon}</span>
      <span>{option.name}</span>
    </button>
  );
}

function FoodPage({ selectedFood, onSelectFood, onNext }) {
  return (
    <PageShell compact>
      <ProgressDots page={4} />
      <p className="eyebrow">snack strategy</p>
      <h1>What are you feeling?</h1>

      <div className="card-grid food-grid">
        {foodOptions.map((food) => (
          <OptionCard
            key={food.name}
            option={food}
            selected={selectedFood === food.name}
            onClick={() => onSelectFood(food.name)}
          />
        ))}
      </div>

      <button className="primary-button" type="button" disabled={!selectedFood} onClick={onNext}>
        {selectedFood ? "Mmmm sounds yummy" : "Pick one first"}
      </button>
    </PageShell>
  );
}

function ActivityPage({ date, time, food, selectedActivity, onSelectActivity, onSubmitPlan, submitStatus }) {
  const formattedDate = date
    ? new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" }).format(new Date(`${date}T00:00`))
    : "";

  return (
    <PageShell compact>
      <ProgressDots page={5} />
      <p className="eyebrow">date mood</p>
      <h1>What's your vibe? Pick an ideal activity.</h1>

      <div className="card-grid activity-grid">
        {activityOptions.map((activity) => (
          <OptionCard
            key={activity.name}
            option={activity}
            selected={selectedActivity === activity.name}
            onClick={() => onSelectActivity(activity.name)}
          />
        ))}
      </div>

      {selectedActivity && (
        <div className="summary-card">
          <p className="plan-title">Sounds like a plan!</p>
          <div className="summary-grid">
            <span>Date</span>
            <strong>{formattedDate}</strong>
            <span>Time</span>
            <strong>{time}</strong>
            <span>Food</span>
            <strong>{food}</strong>
            <span>Activity</span>
            <strong>{selectedActivity}</strong>
          </div>
          <p className="saved-note">Saved on this device.</p>
          <button className="secondary-button" type="button" onClick={onSubmitPlan} disabled={submitStatus === "sending"}>
            {submitStatus === "sending" ? "Sending..." : "Deal done"}
          </button>
          {submitStatus === "sent" && <p className="sent-message">Plan sent to Ayush's Gmail!</p>}
          {submitStatus === "error" && <p className="validation-message">Could not send right now. Try once more.</p>}
        </div>
      )}
    </PageShell>
  );
}

export default function App() {
  const [page, setPage] = useState(1);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [food, setFood] = useState("");
  const [activity, setActivity] = useState("");
  const [submitStatus, setSubmitStatus] = useState("idle");

  useEffect(() => {
    if (!date || !time || !food || !activity) return;
    localStorage.setItem(savedPlanKey, JSON.stringify(buildPlan({ date, time, food, activity })));
  }, [date, time, food, activity]);

  const submitPlan = async () => {
    if (!date || !time || !food || !activity) return;
    const plan = buildPlan({ date, time, food, activity });
    localStorage.setItem(savedPlanKey, JSON.stringify(plan));

    setSubmitStatus("sending");

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${ownerEmail}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          _subject: "She picked the date plan!",
          _template: "table",
          message: "She completed the romantic date form.",
          date: plan.date,
          time: plan.time,
          food: plan.food,
          activity: plan.activity,
          savedAt: plan.savedAt,
        }),
      });

      if (!response.ok) {
        throw new Error("Email request failed");
      }

      setSubmitStatus("sent");
    } catch {
      setSubmitStatus("error");
    }
  };

  if (page === 1) {
    return <InvitePage onYes={() => setPage(2)} />;
  }

  if (page === 2) {
    return <CelebrationPage onNext={() => setPage(3)} />;
  }

  if (page === 3) {
    return (
      <DatePage
        date={date}
        time={time}
        onDateChange={setDate}
        onTimeChange={setTime}
        onNext={() => setPage(4)}
      />
    );
  }

  if (page === 4) {
    return <FoodPage selectedFood={food} onSelectFood={setFood} onNext={() => setPage(5)} />;
  }

  return (
    <ActivityPage
      date={date}
      time={time}
      food={food}
      selectedActivity={activity}
      onSelectActivity={setActivity}
      onSubmitPlan={submitPlan}
      submitStatus={submitStatus}
    />
  );
}
