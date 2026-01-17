type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export function SectionHeader({ eyebrow, title, description, align = "left" }: Props) {
  return (
    <div className={`space-y-3 ${align === "center" ? "text-center" : ""}`}>
      <p className="text-xs uppercase tracking-[0.3em] text-brand">{eyebrow}</p>
      <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">{title}</h2>
      {description ? <p className="max-w-2xl text-sm text-slate-300">{description}</p> : null}
    </div>
  );
}
