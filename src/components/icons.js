import {
  Award, Clock, CreditCard, Droplets, FlaskConical, Flower2, Gem, Gift, Headphones, Heart, Leaf, Package, RotateCcw, ShieldCheck, Sparkles, Star, Sun, Truck, Users, Wind,
} from "lucide-react";

/** Icons an admin can choose from in the content editor. */
export const ICONS = {
  gem: Gem, leaf: Leaf, gift: Gift, truck: Truck, flower: Flower2, flask: FlaskConical, heart: Heart, box: Package, shield: ShieldCheck, users: Users,
  droplets: Droplets, sparkles: Sparkles, star: Star, clock: Clock, award: Award, wind: Wind, sun: Sun, returns: RotateCcw, card: CreditCard, support: Headphones,
};

export function Icon({ name, ...props }) {
  const Glyph = ICONS[name] || Gem;
  return <Glyph strokeWidth={1.3} aria-hidden {...props} />;
}

const SOCIAL = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" /></>,
  facebook: <path fill="currentColor" stroke="none" d="M13.6 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.6 1.6-1.6h1.7V3.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.3v2.3H7.5V13h2.8v8z" />,
  youtube: <path fill="currentColor" stroke="none" fillRule="evenodd" d="M5 5.5h14A2.5 2.5 0 0 1 21.500 8v8a2.500 2.500 0 0 1-2.500 2.500H5A2.500 2.500 0 0 1 2.500 16V8A2.500 2.500 0 0 1 5 5.500zM10 9v6l5.200-3z" />,
  linkedin: <path fill="currentColor" stroke="none" d="M4 9h3.500v11H4zM5.750 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.300v1.500c.5-.9 1.700-1.800 3.400-1.800 3.500 0 4.300 2.200 4.300 5.200V20h-3.500v-5.500c0-1.400 0-3-1.900-3s-2.100 1.400-2.100 2.900V20H10z" />,
};

export function SocialIcon({ name, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden {...props}>
      {SOCIAL[name]}
    </svg>
  );
}
