import Image from "next/image";

// The real hand-lettered logo (from the brand files), in two tones.
// Charcoal for light backgrounds, cream for dark ones. The crown stays gold.

const SRC = {
  charcoal: "/brand/logo-stacked-charcoal.png",
  cream: "/brand/logo-stacked-cream.png",
};

type Props = { tone?: keyof typeof SRC; className?: string; priority?: boolean };

export function Logo({ tone = "charcoal", className, priority }: Props) {
  return (
    <Image
      src={SRC[tone]}
      alt="Wobble Strong"
      width={1400}
      height={1103}
      className={className}
      priority={priority}
      sizes="(max-width: 860px) 300px, 440px"
    />
  );
}
