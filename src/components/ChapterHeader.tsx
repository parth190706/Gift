interface ChapterHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  darkSurface?: boolean;
}

export function ChapterHeader({
  eyebrow,
  title,
  subtitle,
  darkSurface = false,
}: ChapterHeaderProps) {
  return (
    <div className="mx-auto mb-6 max-w-2xl text-center">
      {eyebrow && (
        <p
          className={`mb-2 text-xs font-semibold tracking-[0.14em] ${
            darkSurface ? 'text-[#E8C77A]' : 'text-[#8C5E74]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h1
        className={`font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-semibold leading-[1.15] tracking-tight ${
          darkSurface ? 'text-[#FFF8ED]' : 'text-[#3E2A3F]'
        }`}
      >
        {title}
      </h1>
      <p
        className={`mt-2.5 text-base leading-relaxed sm:text-[1.0625rem] ${
          darkSurface ? 'text-[#DCD0FF]/90' : 'text-[#6B4E6C]'
        }`}
      >
        {subtitle}
      </p>
    </div>
  );
}
