import { useEffect, useRef, useState } from "react";

/**
 * OnboardingOverlay — 4 steps
 * Step 1: Spotlight no botão "Adicionar" do header (cartão)
 * Step 2: Frame iluminando o modal AddCartao aberto
 * Step 3: Spotlight no botão "Adicionar" da barra de lançamentos
 * Step 4: Frame iluminando o formulário de lançamento aberto
 */
export default function OnboardingOverlay({ step, targetRef, onDismiss, onSkip }) {
  const [rect, setRect] = useState(null);
  const rafRef = useRef(null);

  useEffect(() => {
    function tick() {
      if (targetRef?.current) {
        const r = targetRef.current.getBoundingClientRect();
        setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [targetRef]);

  if (!rect) return null;

  if (step === 2 || step === 4) {
    const PAD = 14;
    const fTop = rect.top - PAD;
    const fLeft = rect.left - PAD;
    const fW = rect.width + PAD * 2;
    const fH = rect.height + PAD * 2;

    const label =
      step === 2
        ? "Preencha os dados do seu cartão 👆"
        : "Preencha os dados do lançamento 👆";

    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 3000, pointerEvents: "none" }}>
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: Math.max(0, fTop),
            background: "rgba(5,7,15,0.75)",
            backdropFilter: "blur(4px)",
          }}
        />
        <div
          style={{
            position: "fixed",
            top: fTop + fH,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(5,7,15,0.75)",
            backdropFilter: "blur(4px)",
          }}
        />
        <div
          style={{
            position: "fixed",
            top: fTop,
            left: 0,
            width: Math.max(0, fLeft),
            height: fH,
            background: "rgba(5,7,15,0.75)",
            backdropFilter: "blur(4px)",
          }}
        />
        <div
          style={{
            position: "fixed",
            top: fTop,
            left: fLeft + fW,
            right: 0,
            height: fH,
            background: "rgba(5,7,15,0.75)",
            backdropFilter: "blur(4px)",
          }}
        />

        <div
          style={{
            position: "fixed",
            top: fTop,
            left: fLeft,
            width: fW,
            height: fH,
            borderRadius: 22,
            border: "2px solid rgba(255,255,255,0.3)",
            boxShadow: "0 0 0 4px rgba(56,189,248,0.2), 0 0 40px rgba(56,189,248,0.18)",
            pointerEvents: "none",
            animation: "obFramePulse 2.5s ease-in-out infinite",
          }}
        />

        <div
          style={{
            position: "fixed",
            top: fTop + fH + 14,
            left: fLeft + fW / 2,
            transform: "translateX(-50%)",
            background: "rgba(15,23,42,0.92)",
            border: "1px solid rgba(255,255,255,0.14)",
            borderRadius: 999,
            padding: "9px 18px",
            color: "#f1f5f9",
            fontFamily: "var(--font)",
            fontSize: 13,
            fontWeight: 600,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            backdropFilter: "blur(16px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
            animation: "obFadeIn 0.35s ease",
            zIndex: 3001,
          }}
        >
          {label}
        </div>

        <StepDots step={step} />

        <style>{`
          @keyframes obFramePulse {
            0%, 100% { box-shadow: 0 0 0 4px rgba(56,189,248,0.20), 0 0 40px rgba(56,189,248,0.16); }
            50% { box-shadow: 0 0 0 6px rgba(56,189,248,0.34), 0 0 60px rgba(56,189,248,0.28); }
          }
          @keyframes obFadeIn {
            from { opacity: 0; transform: translateX(-50%) translateY(6px); }
            to { opacity: 1; transform: translateX(-50%) translateY(0); }
          }
        `}</style>
      </div>
    );
  }

  const PAD = 12;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const radius = Math.max(rect.width, rect.height) / 2 + PAD;

  const textos = {
    1: {
      titulo: "Bem-vindo!",
      sub: "Comece adicionando o seu primeiro cartão para organizar suas finanças.",
      acao: "Adicionar cartão",
    },
    3: {
      titulo: "Cartão criado!",
      sub: "Agora adicione o seu primeiro lançamento para começar a controlar suas finanças.",
      acao: "Adicionar lançamento",
    },
  };
  const t = textos[step];

  const BALAO_H = 190;
  const balaoAbaixo = cy + radius + 16 + BALAO_H < window.innerHeight;
  const balaoTop = balaoAbaixo ? cy + radius + 16 : cy - radius - 16 - BALAO_H;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 3000, pointerEvents: "none" }}>
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <defs>
          <mask id="ob-mask">
            <rect width="100%" height="100%" fill="white" />
            <circle cx={cx} cy={cy} r={radius} fill="black" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(5,7,15,0.82)" mask="url(#ob-mask)" />
        <circle
          cx={cx}
          cy={cy}
          r={radius + 3}
          fill="none"
          stroke="rgba(255,255,255,0.32)"
          strokeWidth="2"
          style={{ animation: "obPulseRing 2s ease-in-out infinite", transformOrigin: `${cx}px ${cy}px` }}
        />
      </svg>

      <div
        style={{
          position: "fixed",
          top: cy - radius,
          left: cx - radius,
          width: radius * 2,
          height: radius * 2,
          borderRadius: "50%",
          cursor: "pointer",
          zIndex: 3002,
          pointerEvents: "auto",
        }}
        onClick={(e) => {
          e.stopPropagation();
          onDismiss?.();
        }}
      />

      <div
        style={{
          position: "fixed",
          top: balaoTop,
          left: "50%",
          transform: "translateX(-50%)",
          width: "clamp(270px, 88vw, 380px)",
          background: "rgba(15,23,42,0.95)",
          border: "1px solid rgba(255,255,255,0.14)",
          borderRadius: 22,
          padding: "24px 26px 20px",
          boxShadow: "0 20px 56px rgba(0,0,0,0.65)",
          backdropFilter: "blur(20px)",
          textAlign: "center",
          pointerEvents: "auto",
          animation: "obSpotFadeIn 0.35s ease",
          zIndex: 3001,
        }}
      >
        <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#f1f5f9", fontFamily: "var(--font)" }}>
          {t.titulo}
        </p>
        <p style={{ margin: "10px 0 18px", fontSize: 13, color: "#94a3b8", fontFamily: "var(--font)", lineHeight: 1.6 }}>
          {t.sub}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss?.();
          }}
          style={{
            width: "100%",
            padding: "11px 0",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #0284c7, #2563eb)",
            color: "#fff",
            fontFamily: "var(--font)",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            marginBottom: 10,
          }}
        >
          {t.acao}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSkip?.();
          }}
          style={{
            width: "100%",
            padding: "9px 0",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.10)",
            background: "transparent",
            color: "#94a3b8",
            fontFamily: "var(--font)",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Mais tarde
        </button>

        <StepDots step={step} inline />
      </div>

      <style>{`
        @keyframes obPulseRing {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.72; transform: scale(1.06); }
        }
        @keyframes obSpotFadeIn {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}

function StepDots({ step, inline }) {
  const wrapper = {
    display: "flex",
    justifyContent: "center",
    gap: 6,
    marginTop: inline ? 16 : 0,
    ...(inline
      ? {}
      : {
          position: "fixed",
          bottom: 28,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 3003,
        }),
  };

  return (
    <div style={wrapper}>
      {[1, 2, 3, 4].map((s) => (
        <div
          key={s}
          style={{
            width: s === step ? 20 : 6,
            height: 6,
            borderRadius: 3,
            background: s === step ? "#38bdf8" : "rgba(255,255,255,0.22)",
            transition: "width 0.3s ease, background 0.3s ease",
          }}
        />
      ))}
    </div>
  );
}
