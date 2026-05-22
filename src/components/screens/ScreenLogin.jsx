import { useState } from 'react';
import Icons from '../../icons';
import { useAuth } from '../../hooks/useAuth';

const I = Icons;

function PreviewStack() {
  return (
    <div style={{
      position: "absolute", top: "50%", left: "50%",
      transform: "translate(-50%, -55%)",
      width: 360,
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      {[
        { t: "Q3 디자인 시스템 리뷰 PR 머지", c: "var(--cat-work)", done: false, due: "오늘 14:00", rot: -2 },
        { t: "헬스장 — 하체 루틴",            c: "var(--cat-health)", done: false, due: "19:00", rot: 1 },
        { t: "월간 회고 작성",                c: "var(--cat-personal)", done: true, due: "완료", rot: -1 },
      ].map((card, i) => (
        <div key={i} style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
          padding: "14px 16px",
          display: "flex", alignItems: "center", gap: 12,
          boxShadow: "0 6px 24px rgb(0 0 0 / 0.06), 0 1px 2px rgb(0 0 0 / 0.04)",
          transform: `rotate(${card.rot}deg) translateX(${i * 12}px)`,
        }}>
          <span style={{
            width: 20, height: 20, borderRadius: 999,
            border: card.done ? "1.5px solid var(--color-accent)" : "1.5px solid var(--color-gray-300)",
            background: card.done ? "var(--color-accent)" : "transparent",
            display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            {card.done && <I.Check size={11} color="white" />}
          </span>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: card.c }} />
          <span style={{
            flex: 1, fontSize: 14, fontWeight: 500,
            color: card.done ? "var(--fg-3)" : "var(--fg-1)",
            textDecoration: card.done ? "line-through" : "none",
          }}>{card.t}</span>
          <span style={{ fontSize: 12, color: "var(--fg-3)", fontVariantNumeric: "tabular-nums" }}>{card.due}</span>
        </div>
      ))}
    </div>
  );
}

export default function ScreenLogin({ onSignIn }) {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  function validate() {
    if (mode === 'signup') {
      if (pw.length < 8) return '비밀번호는 8자 이상이어야 합니다';
      if (pw !== pwConfirm) return '비밀번호가 일치하지 않습니다';
    }
    return null;
  }

  const submit = async (e) => {
    e && e.preventDefault();
    setErrorMsg('');

    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);
    if (mode === 'login') {
      const { error } = await signIn(email, pw);
      setLoading(false);
      if (error) { setErrorMsg(error); return; }
      onSignIn();
    } else {
      const { error } = await signUp(email, pw);
      setLoading(false);
      if (error) { setErrorMsg(error); return; }
      onSignIn();
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    const { error } = await signInWithGoogle();
    if (error) setErrorMsg(error);
  };

  return (
    <div style={{
      height: "100%", display: "grid",
      gridTemplateColumns: "minmax(420px, 1fr) 1.05fr",
      background: "var(--color-background)",
    }}>
      {/* LEFT — sign-in / sign-up form */}
      <div style={{
        display: "flex", flexDirection: "column",
        padding: "48px 56px",
      }}>
        {/* brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--fg-1)" }}>
          <span style={{
            width: 28, height: 28, borderRadius: 8,
            background: "var(--color-accent)", color: "white",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
          }}>
            <I.Check size={16} />
          </span>
          <span style={{ fontWeight: 600, fontSize: 16, letterSpacing: "-0.01em" }}>도담</span>
          <span style={{ fontSize: 13, color: "var(--fg-3)", marginLeft: 2 }}>· 일을 가볍게</span>
        </div>

        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
          <form onSubmit={submit} noValidate style={{ width: "100%", maxWidth: 360 }}>
            {mode === 'login' ? (
              <>
                <h1 style={{
                  fontSize: 32, fontWeight: 600, letterSpacing: "-0.025em",
                  color: "var(--fg-1)", margin: "0 0 8px",
                }}>다시 오신 걸 환영해요</h1>
                <p style={{ color: "var(--fg-3)", margin: "0 0 32px", fontSize: 15 }}>
                  오늘 해야 할 일을 정리하러 가볼까요?
                </p>
              </>
            ) : (
              <>
                <h1 style={{
                  fontSize: 32, fontWeight: 600, letterSpacing: "-0.025em",
                  color: "var(--fg-1)", margin: "0 0 8px",
                }}>계정 만들기</h1>
                <p style={{ color: "var(--fg-3)", margin: "0 0 32px", fontSize: 15 }}>
                  도담에 가입하여 나만의 할 일을 관리하세요.
                </p>
              </>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="field">
                <label htmlFor="email">이메일</label>
                <input
                  id="email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="password">비밀번호</label>
                <input
                  id="password"
                  className="input"
                  type="password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? "current-password" : "new-password"}
                  required
                />
              </div>

              {mode === 'signup' && (
                <div className="field">
                  <label htmlFor="pw-confirm">비밀번호 확인</label>
                  <input
                    id="pw-confirm"
                    className="input"
                    type="password"
                    value={pwConfirm}
                    onChange={(e) => setPwConfirm(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                  />
                </div>
              )}

              {/* 오류 메시지 */}
              {errorMsg && (
                <div style={{
                  fontSize: 13, color: "var(--color-danger)",
                  background: "var(--color-danger-soft, #fef2f2)",
                  border: "1px solid var(--color-danger)",
                  borderRadius: 8, padding: "10px 14px",
                }}>
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="button button--primary button--lg"
                disabled={loading}
                style={{ marginTop: 8 }}
              >
                {loading
                  ? "들어가는 중…"
                  : mode === 'login' ? "로그인" : "계정 만들기"
                }
              </button>

              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                color: "var(--fg-3)", fontSize: 12, margin: "8px 0",
              }}>
                <span style={{ flex: 1, height: 1, background: "var(--color-border)" }} />
                또는
                <span style={{ flex: 1, height: 1, background: "var(--color-border)" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button
                  type="button"
                  className="button button--tertiary button--lg"
                  onClick={handleGoogle}
                >
                  <I.Google size={18} /> Google
                </button>
                <button
                  type="button"
                  className="button button--tertiary button--lg"
                  disabled
                  title="준비 중입니다"
                  style={{ opacity: 0.45, cursor: "not-allowed" }}
                >
                  <I.Apple size={18} /> Apple
                </button>
              </div>

              <p style={{
                color: "var(--fg-3)", fontSize: 13,
                textAlign: "center", marginTop: 24,
              }}>
                {mode === 'login' ? (
                  <>계정이 없으신가요?{' '}
                    <button
                      type="button"
                      className="link"
                      style={{
                        background: "none", border: "none", cursor: "pointer",
                        fontSize: 13, color: "var(--color-accent)", padding: 0,
                        fontFamily: "inherit",
                      }}
                      onClick={() => { setMode('signup'); setErrorMsg(''); }}
                    >
                      가입하기
                    </button>
                  </>
                ) : (
                  <>이미 계정이 있으신가요?{' '}
                    <button
                      type="button"
                      className="link"
                      style={{
                        background: "none", border: "none", cursor: "pointer",
                        fontSize: 13, color: "var(--color-accent)", padding: 0,
                        fontFamily: "inherit",
                      }}
                      onClick={() => { setMode('login'); setErrorMsg(''); }}
                    >
                      로그인
                    </button>
                  </>
                )}
              </p>
            </div>
          </form>
        </div>

        <div style={{ color: "var(--fg-4)", fontSize: 12 }}>
          © 2026 도담 · <a className="link" href="#" style={{ color: "var(--fg-3)" }}>이용약관</a> · <a className="link" href="#" style={{ color: "var(--fg-3)" }}>개인정보</a>
        </div>
      </div>

      {/* RIGHT — quote / illustration panel */}
      <div style={{
        position: "relative",
        background: "var(--color-surface-secondary)",
        borderLeft: "1px solid var(--color-border)",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 0, padding: 56,
          display: "flex", flexDirection: "column", justifyContent: "space-between",
        }}>
          <div />
          <PreviewStack />
          <div style={{ maxWidth: 420 }}>
            <p style={{
              fontSize: 24, lineHeight: 1.4, color: "var(--fg-1)",
              fontWeight: 500, letterSpacing: "-0.01em", margin: 0,
            }}>
              "오늘 끝낸 8개의 작은 일이,<br />
              다음 주의 큰 일을 가능하게 합니다."
            </p>
            <div style={{ marginTop: 16, color: "var(--fg-3)", fontSize: 14 }}>
              — 도담 사용자 후기, 2025년 11월
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
