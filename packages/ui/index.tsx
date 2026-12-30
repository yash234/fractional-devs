import type { ReactNode } from "react";
export { Header, Inquiry, Code } from "./controls";
export function Logo({
  volt = false,
  mono = false,
}: {
  volt?: boolean;
  mono?: boolean;
}) {
  return (
    <span className="logo" aria-label="Fractional Devs" role="img">
      {volt ? "FRACTIONAL.DEVS" : "fractional"}
      <span style={mono ? { color: "inherit" } : undefined}>
        {volt ? "▪" : "/devs"}
      </span>
    </span>
  );
}
export function Button({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <a className={"btn " + (secondary ? "secondary" : "")} href={href}>
      {children}
    </a>
  );
}
export function Grid({
  children,
  three = false,
}: {
  children: ReactNode;
  three?: boolean;
}) {
  return <div className={three ? "grid3" : "grid2"}>{children}</div>;
}
export function Panel({
  children,
  featured = false,
}: {
  children: ReactNode;
  featured?: boolean;
}) {
  return (
    <div className={"panel stack " + (featured ? "feature" : "")}>
      {children}
    </div>
  );
}
export function Table({
  columns,
  rows,
}: {
  columns: string[];
  rows: string[][];
}) {
  return (
    <div
      className="scroll"
      role="region"
      aria-label={columns.join(" and ")}
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
