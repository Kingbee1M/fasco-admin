import type { ReactNode } from "react";

interface PageHeadingProps {
  title: string;
  description: string;
  eyebrow?: string;
  action?: ReactNode;
}

export default function PageHeading({
  title,
  description,
  eyebrow = "YOUR CATALOG",
  action,
}: PageHeadingProps) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}
