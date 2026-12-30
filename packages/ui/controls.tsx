"use client";
import { useRef, useState, type ReactNode } from "react";
type Link = { path: string; label: string };
export function Header({
  logo,
  home,
  links,
  menu,
  contact,
  current,
}: {
  logo: ReactNode;
  home: string;
  links: Link[];
  menu: ReactNode;
  contact: Link;
  current: string;
}) {
  const [open, set] = useState(false),
    [expanded, expand] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null),
    sub = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="panel"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          set(false);
          expand(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (expanded) {
            expand(false);
            sub.current?.focus();
          } else if (open) {
            set(false);
            toggle.current?.focus();
          }
        }
      }}
    >
      <a href={home}>{logo}</a>
      <button
        className="mobile label"
        ref={toggle}
        aria-controls="nav"
        aria-expanded={open}
        onClick={() => {
          set(!open);
          expand(false);
        }}
      >
        {open ? "Close ×" : "Menu +"}
      </button>
      <nav id="nav" aria-label="Primary" className={open ? "open" : ""}>
        {links.map(({ path, label }, i) => (
          <div key={path}>
            <a href={path} aria-current={path === current ? "page" : undefined}>
              {label}
            </a>
            {i === 0 && (
              <>
                <button
                  ref={sub}
                  aria-expanded={expanded}
                  aria-controls="services"
                  aria-label="Explore capabilities"
                  onClick={() => expand(!expanded)}
                >
                  {expanded ? "−" : "+"}
                </button>
                <div hidden={!expanded} id="services" className="drop panel">
                  {menu}
                </div>
              </>
            )}
          </div>
        ))}
        <a className="mobile" href={contact.path}>
          {contact.label}
        </a>
      </nav>
      <a className="btn" href={contact.path}>
        {contact.label}
      </a>
    </header>
  );
}
export function Code({ value }: { value: string }) {
  const [status, set] = useState("Copy code");
  return (
    <div className="panel bg-surface">
      <button
        className="label underline"
        aria-live="polite"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set("Copied");
          } catch {
            set("Select code to copy manually");
          }
        }}
      >
        {status}
      </button>
      <pre tabIndex={0}>
        <code>{value}</code>
      </pre>
    </div>
  );
}
export function Inquiry({ options }: { options: string[] }) {
  const [errors, set] = useState<Record<string, string>>({}),
    [ok, done] = useState(false);
  return (
    <form
      className="panel stack"
      noValidate
      onInput={() => done(false)}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget,
          issues: Record<string, string> = {};
        for (const input of form.querySelectorAll(
          "input,textarea",
        ) as NodeListOf<HTMLInputElement | HTMLTextAreaElement>) {
          if (!input.value.trim()) issues[input.id] = "This field is required.";
          else if (!input.validity.valid)
            issues[input.id] = "Enter a valid email address.";
        }
        set(issues);
        done(!Object.keys(issues).length);
        form
          .querySelector<HTMLElement>('[id="' + Object.keys(issues)[0] + '"]')
          ?.focus();
      }}
    >
      <p>
        Review only. Details stay in this browser. Please leave out confidential
        information.
      </p>
      {["name", "email", "brief"].map((id, i) => {
        const attrs = {
          id,
          required: true,
          "aria-invalid": !!errors[id],
          "aria-describedby": errors[id] ? id + "-error" : undefined,
        };
        return (
          <div key={id}>
            <label htmlFor={id}>
              {["Name", "Work email", "Project brief"][i]}
            </label>
            {i === 2 ? (
              <textarea {...attrs} rows={5} />
            ) : (
              <input {...attrs} type={i ? "email" : "text"} autoComplete={id} />
            )}
            {errors[id] && (
              <small className="text-link" id={id + "-error"} role="alert">
                {errors[id]}
              </small>
            )}
          </div>
        );
      })}
      <label className="block">
        Project stage (optional)
        <select>
          <option>Still deciding</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn">
        Review inquiry
      </button>
      <p role="status">
        {ok ? "Your details look complete. Nothing was sent." : ""}
      </p>
    </form>
  );
}
