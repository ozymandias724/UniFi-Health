import type { ReactNode } from "react";

interface PageIntroProps {
  title: string;
  children?: ReactNode;
}

function PageIntro({ title, children }: PageIntroProps) {
  return (
    <section className="intro">
      <div className="container">
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}

export default PageIntro;
