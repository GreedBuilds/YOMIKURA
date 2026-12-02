"use client";

import { useState, useRef, useEffect, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, AtSign, BookOpenText, CheckCircle2, CircleHelp,
  Eye, EyeOff, Feather, FileImage, KeyRound, LockKeyhole, Mail,
  PenLine, Send, ShieldCheck, Sparkles, UserRound, Clock3, LoaderCircle,
} from "lucide-react";
import { AuthShell, type AuthMode } from "@/components/auth/auth-shell";
import { SakugaAction } from "@/components/sakuga-action";
import { SakugaCheckbox } from "@/components/sakuga-checkbox";
import { createClient } from "@/lib/supabase/client";
import { homeForRole, type AccountRole } from "@/lib/auth/roles";
import { safeAccountDestination,LOGIN_DESTINATION_COOKIE } from "@/lib/auth/account-navigation";

type Notice = { kind: "info" | "error"; message: string };
type Fields = { fullName: string; email: string; password: string; confirm: string; penName: string; portfolio: string; bio: string; message: string };
const initialFields: Fields = { fullName: "", email: "", password: "", confirm: "", penName: "", portfolio: "", bio: "", message: "" };

const pageCopy: Record<AuthMode, { label: string; title: string; subtitle: string }> = {
  admin: { label: "管理者 · ADMIN ACCESS", title: "Administrator Sign In", subtitle: "Sign in with your assigned administrator username and password." },
  login: { label: "ログイン · SIGN IN", title: "Welcome Back", subtitle: "Log in to your YOMIKURA account." },
  register: { label: "アカウント作成 · CREATE ACCOUNT", title: "Create an Account", subtitle: "Join YOMIKURA 読み蔵 and be part of a community that reads, follows, and creates." },
  forgot: { label: "パスワード再設定 · ACCOUNT RECOVERY", title: "Forgot Your Password?", subtitle: "Enter your email and we’ll send you a secure password reset link." },
  verify: { label: "メール認証 · EMAIL VERIFICATION", title: "Verify Your Email", subtitle: "Check your inbox for your email verification link." },
  reset: { label: "パスワード再設定 · RESET PASSWORD", title: "Reset Your Password", subtitle: "Choose a new password for your account." },
  author: { label: "作家申請 · AUTHOR APPLICATION", title: "Become a Creator on YOMIKURA", subtitle: "Share your original manga or light novel work and apply to become a creator." },
};

type FieldName = keyof Fields;

function Field({
  label, name, type = "text", placeholder, value, onChange, autoComplete,
  icon, required = false, minLength, multiline = false,
}: {
  label: string; name: FieldName; type?: string; placeholder?: string; value: string;
  onChange: (value: string) => void; autoComplete?: string; icon?: ReactNode;
  required?: boolean; minLength?: number; multiline?: boolean;
}) {
  const [show, setShow] = useState(false);
  const password = type === "password";
  const inputType = password && show ? "text" : type;
  const id = "field-" + name;
  return (
    <div className="field-group">
      <label htmlFor={id}>{label} {required && <span className="required-star">*</span>}</label>
      <div className={"field-wrap" + (multiline ? " is-textarea" : "")}>
        {icon && <span className="field-icon" aria-hidden="true">{icon}</span>}
        {multiline
          ? <textarea id={id} name={name} value={value} onChange={e => onChange(e.target.value)} required={required} minLength={minLength} rows={4} placeholder={placeholder} />
          : <input id={id} name={name} type={inputType} value={value} onChange={e => onChange(e.target.value)} required={required} minLength={minLength} autoComplete={autoComplete} placeholder={placeholder} />}
        {password && <button className="password-toggle" data-sakuga-ink="compact" type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? "Hide " + label : "Show " + label}>{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button>}
      </div>
    </div>
  );
}

function GoogleMark() {
  return <span className="google-mark" aria-hidden="true">G</span>;
}

type AuthorState = "idle" | "pending" | "approved" | "unavailable";

export function AuthScreen({ mode, initialAuthorState = "idle", authorAuthenticated = false }: { mode: AuthMode; initialAuthorState?: AuthorState; authorAuthenticated?: boolean }) {
  const [fields, setFields] = useState<Fields>(initialFields);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [remember, setRemember] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [authorState, setAuthorState] = useState<AuthorState>(initialAuthorState);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const submitLock = useRef(false);
  const statusHeading = useRef<HTMLHeadingElement>(null);
  const authorResolved = mode === "author" && authorState !== "idle";
  useEffect(() => { if (justSubmitted && authorState === "pending") statusHeading.current?.focus(); }, [justSubmitted, authorState]);

  const set = (name: FieldName, value: string) => { setFields(previous => ({ ...previous, [name]: value })); setNotice(null); };
  const props = (name: FieldName) => ({ value: fields[name], onChange: (value: string) => set(name, value) });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitLock.current || busy || authorResolved) return;
    if ((mode === "register" || mode === "reset") && fields.password !== fields.confirm) {
      setNotice({ kind: "error", message: "Your passwords do not match." }); return;
    }
    if ((mode === "register" || mode === "reset") && fields.password.length < 8) {
      setNotice({ kind: "error", message: "Use at least 8 characters for your password." }); return;
    }
    if (mode === "author" && !agreed) {
      setNotice({ kind: "error", message: "Please confirm that you own or have permission to publish the work." }); return;
    }
    submitLock.current = true;
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "author") {
        if (selectedFiles.length) {
          setNotice({ kind: "error", message: "Sample file uploads are not available yet. Please use an HTTPS portfolio link, or remove the selected files before submitting." });
          return;
        }
        const response = await fetch("/api/author/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            penName: fields.penName, bio: fields.bio,
            statement: fields.message, portfolioUrl: fields.portfolio,
            rightsConfirmed: agreed,
          }),
        });
        const result = await response.json();
        if (response.status === 409 && result.code === "application_pending") {
          setAuthorState("pending"); setJustSubmitted(true); return;
        }
        if (!response.ok || result.submitted !== true) throw new Error(result.error ?? "Application could not be submitted.");
        setAuthorState("pending"); setJustSubmitted(true);
        return;
      }
      if (mode === "admin") {
        const response = await fetch("/api/auth/admin-login", {
          method: "POST", headers: {"Content-Type":"application/json"},
          body: JSON.stringify({username: fields.fullName.trim(), password:fields.password})
        });
        if (!response.ok) {
          const result = await response.json().catch(()=>null);
          throw new Error(result?.error ?? "Unable to sign in. Please try again.");
        }
        window.location.assign("/preview/admin");
        return;
      }
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: fields.email.trim(), password: fields.password });
        if (error) throw new Error(error.message);
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (!response.ok) {
          await supabase.auth.signOut();
          throw new Error("This account is not available for sign-in. Please contact support.");
        }
        const data: { role: AccountRole; onboardingChoice: string | null } = await response.json();
        if (data.role === "reader" && !data.onboardingChoice) { window.location.assign("/onboarding"); return; }
        const next = new URLSearchParams(window.location.search).get("next");
        const safeNext = safeAccountDestination(next,data.role);
        window.location.assign(safeNext ?? homeForRole(data.role));
        return;
      }
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: fields.email.trim(),
          password: fields.password,
          options: {
            data: { display_name: fields.fullName.trim().slice(0, 100) },
            emailRedirectTo: window.location.origin + "/auth/callback",
          },
        });
        if (error) throw new Error(error.message);
        if (data.session) {
          window.location.assign("/onboarding");
        } else {
          setNotice({ kind: "info", message: "Check your email for the verification link before signing in." });
        }
        return;
      }
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(fields.email.trim(), {
          redirectTo: window.location.origin + "/auth/callback?next=/reset-password",
        });
        if (error) throw new Error(error.message);
        setNotice({ kind: "info", message: "If your email is registered, a reset link will be sent." });
        return;
      }
      if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({ password: fields.password });
        if (error) throw new Error(error.message);
        await supabase.auth.signOut();
        window.location.assign("/login?reset=success");
        return;
      }
      if (mode === "verify") {
        const { error } = await supabase.auth.resend({ email: fields.email.trim(), type: "signup" });
        if (error) throw new Error(error.message);
        setNotice({ kind: "info", message: "If this email has a pending verification, a new link will be sent." });
      }
    } catch (error) {
      setNotice({ kind: "error", message: error instanceof Error ? error.message : "An unexpected error occurred." });
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  async function continueWithGoogle() {
    try {
      const supabase = createClient();
      const next = new URLSearchParams(window.location.search).get("next");
      const destination = next==="/library"||next==="/account"?next:"";
      document.cookie=LOGIN_DESTINATION_COOKIE+"="+encodeURIComponent(destination)+"; Path=/auth/callback; Max-Age="+(destination?600:0)+"; SameSite=Lax"+(window.location.protocol==="https:"?"; Secure":"");
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google", options: { redirectTo: window.location.origin + "/auth/callback" },
      });
      if (error) throw new Error(error.message);
    } catch (error) {
      setNotice({ kind: "error", message: error instanceof Error ? error.message : "Google sign-in is unavailable." });
    }
  }

  const section = pageCopy[mode];
  const emailField = <Field label="Email address" name="email" type="email" placeholder="you@example.com" autoComplete="email" icon={<AtSign size={18}/>} required {...props("email")} />;
  const passwordField = <Field label="Password" name="password" type="password" placeholder="Enter your password" autoComplete={mode === "login" || mode === "admin" ? "current-password" : "new-password"} icon={<LockKeyhole size={18}/>} required minLength={mode === "login" || mode === "admin" ? undefined : 8} {...props("password")} />;
  const confirmField = <Field label="Confirm password" name="confirm" type="password" placeholder="Re-enter your password" autoComplete="new-password" icon={<KeyRound size={18}/>} required minLength={8} {...props("confirm")} />;

  return (
    <AuthShell mode={mode} {...section}>
      {authorResolved ? <section className="author-application-status" aria-labelledby="author-status-heading">
        <div className="author-status-symbol" aria-hidden="true">{authorState === "pending" ? <Clock3 size={31}/> : authorState === "approved" ? <CheckCircle2 size={31}/> : <CircleHelp size={31}/>}</div>
        <span className="author-status-label">{authorState === "pending" ? "UNDER REVIEW" : authorState === "approved" ? "APPROVED" : "STATUS UNAVAILABLE"}</span>
        <h2 id="author-status-heading" ref={statusHeading} tabIndex={-1}>{authorState === "pending" ? "Application received" : authorState === "approved" ? "Your Author Studio is ready" : "Unable to check your application"}</h2>
        <p role="status">{authorState === "pending" ? "Your application is saved and awaiting an administrator’s review. You can continue using your Reader Space while you wait." : authorState === "approved" ? "Your account already has author access. Open your studio to manage your stories." : "Your application status could not be verified. Refresh this page before submitting again."}</p>
        {authorState === "unavailable" ? <button type="button" className="author-status-action" onClick={()=>window.location.reload()}>Check status again <ArrowRight size={18}/></button> : <Link className="author-status-action" data-sakuga-ink="compact" href={authorState === "approved" ? "/preview/creator" : "/preview/reader"}>{authorState === "approved" ? "Open Author Studio" : "Return to Reader Space"} <ArrowRight size={18}/></Link>}
      </section> : <form onSubmit={submit} className="auth-form" aria-busy={busy}>
        {mode === "admin" && <Field label="Administrator username" name="fullName" placeholder="Enter your admin username" autoComplete="username" required icon={<UserRound size={18}/>} {...props("fullName")} />}
        {mode === "register" && <Field label="Full Name" name="fullName" placeholder="Enter your name" autoComplete="nickname" required icon={<UserRound size={18}/>} {...props("fullName")} />}

        {(mode === "login" || mode === "register" || mode === "forgot" || mode === "verify") && emailField}
        {(mode === "login" || mode === "admin" || mode === "register" || mode === "reset") && passwordField}
        {(mode === "register" || mode === "reset") && confirmField}

        {mode === "login" && (
          <div className="form-between">
            <SakugaCheckbox label="Remember me" checked={remember} onChange={setRemember} />
            <Link href="/forgot-password">Forgot password?</Link>
          </div>
        )}

        {mode === "verify" && (
          <div className="verification-art" aria-hidden="true">
            <div className="mail-orbit"><Mail size={45}/><span className="orbit-star top">✦</span><span className="orbit-star bottom">✧</span></div>
            <p>Enter your email and request another verification link if needed.</p>
          </div>
        )}

        {mode === "author" && (
          <fieldset className="author-fields" disabled={busy}>
            <div className="form-section-title"><span>01</span> Creator profile</div>
            <Field label="Pen name" name="penName" placeholder="Your publishing name" icon={<PenLine size={18}/>} required {...props("penName")} />
            <Field label="Creator bio" name="bio" placeholder="A little about you and your writing..." multiline required minLength={40} {...props("bio")} />
            <div className="form-section-title"><span>02</span> Portfolio / sample works</div>
            <Field label="Portfolio link (optional)" name="portfolio" type="url" placeholder="https://your-portfolio.example" icon={<BookOpenText size={18}/>} {...props("portfolio")} />
            <label className="upload-drop" htmlFor="portfolio-files">
              <FileImage size={23}/>
              <strong>{selectedFiles.length ? selectedFiles.length + " sample(s) selected" : "Choose sample pages or writing"}</strong>
              <small>Sample uploads are not enabled. Use an HTTPS portfolio link instead.</small>
              <input id="portfolio-files" type="file" multiple accept="image/png,image/jpeg,image/webp,application/pdf" onChange={e => setSelectedFiles(Array.from(e.target.files ?? []).slice(0, 5).map(f => f.name))}/>
            </label>
            {selectedFiles.length > 0 && <p className="selected-files">{selectedFiles.join(", ")} — not uploaded</p>}
            <div className="form-section-title"><span>03</span> Creator statement</div>
            <Field label="Why do you want to publish on YOMIKURA?" name="message" placeholder="Tell us about your original manga or light novel..." multiline required minLength={50} {...props("message")} />
            <label className="check-line author-agreement"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)}/><span>I own the rights to my submissions or have permission to publish them.</span></label>
          </fieldset>
        )}

        {notice && <p className={"form-notice " + notice.kind} role={notice.kind === "error" ? "alert" : "status"} aria-live="polite">{notice.kind === "error" ? <CircleHelp size={17}/> : <ShieldCheck size={17}/>}<span>{notice.message}</span></p>}

        {mode === "author" && <div className="author-submit-feedback" role="status" aria-live="polite">{busy && <><span className="author-submit-line" aria-hidden="true"/><span>Submitting your application. Please keep this page open.</span></>}</div>}
        <div className="form-action">
          <SakugaAction type="submit" disabled={busy}>
            {mode === "admin" && (busy ? <>Signing in <LoaderCircle className="author-submit-spinner" size={19} aria-hidden="true"/></> : <>Sign in <ShieldCheck size={19}/></>)}
            {mode === "login" && <>Log in <ArrowRight size={19}/></>}
            {mode === "register" && <>Create account <ArrowRight size={19}/></>}
            {mode === "forgot" && <>Send reset link <Send size={18}/></>}
            {mode === "verify" && <>Resend verification <Mail size={18}/></>}
            {mode === "reset" && <>Set new password <CheckCircle2 size={18}/></>}
            {mode === "author" && (busy ? <>Submitting application <LoaderCircle className="author-submit-spinner" size={19} aria-hidden="true"/></> : <>Submit application <Feather size={18}/></>)}
          </SakugaAction>
        </div>

        {(mode === "login" || mode === "register") && (
          <>
            <div className="auth-divider"><span>or continue with</span></div>
            <button type="button" data-sakuga-ink="compact" className="google-button" onClick={continueWithGoogle}><GoogleMark/> Continue with Google</button>
          </>
        )}
      </form>}

      {mode === "admin" && <p className="auth-switch">Restricted administrator access. <Link href="/login">Reader / Author sign in <ArrowRight size={15}/></Link></p>}
      {mode === "login" && <p className="auth-switch">Don’t have an account? <Link href="/register">Create an account <ArrowRight size={15}/></Link></p>}
      {mode === "register" && <p className="auth-switch">Already have an account? <Link href="/login">Log in <ArrowRight size={15}/></Link></p>}
      {(mode === "forgot" || mode === "verify" || mode === "reset") && <p className="auth-switch"><Link href="/login"><ArrowLeft size={15}/> Return to login</Link></p>}
      {mode === "author" && !authorAuthenticated && !authorResolved && <p className="auth-switch">Not registered yet? <Link href="/register">Create a reader account <ArrowRight size={15}/></Link></p>}

      {mode === "author" && !authorResolved && (
        <div className="process-note">
          <div><span>1</span><strong>Apply</strong><small>Tell your story</small></div>
          <div><span>2</span><strong>Review</strong><small>Our team checks it</small></div>
          <div><span>3</span><strong>Publish</strong><small>Share approved work</small></div>
        </div>
      )}
      {mode === "login" && <div className="card-footnote"><Sparkles size={15}/><span>Readers, authors, and admins use one secure sign-in.</span></div>}
    </AuthShell>
  );
}
