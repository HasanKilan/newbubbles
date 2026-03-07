import roseMist from "@/assets/rose-mirage-mist.png";
import roseElixir from "@/assets/rose-mirage-elixir.png";
import roseLotion from "@/assets/rose-mirage-lotion.png";
import roseCream from "@/assets/rose-mirage-cream.png";
import mangoScrub from "@/assets/mango-desire-scrub.png";
import mangoGel from "@/assets/mango-desire-gel.png";
import mangoLotion from "@/assets/mango-desire-lotion.png";
import mangoMist from "@/assets/mango-desire-mist.png";
import libertyScrub from "@/assets/liberty-aura-scrub.png";
import libertyGel from "@/assets/liberty-aura-gel.png";

export type CollectionTheme = "rose" | "sage" | "teal";

export interface Product {
  id: string;
  name: string;
  type: string;
  collection: string;
  theme: CollectionTheme;
  price: number;
  image: string;
  description: string;
}

export const products: Product[] = [
  {
    id: "rose-mist",
    name: "Rose Mirage",
    type: "Body Mist",
    collection: "Rose Mirage",
    theme: "rose",
    price: 29.99,
    image: roseMist,
    description: "A delicate veil of rose petals and warm amber, this body mist wraps you in an aura of timeless elegance. Light yet unforgettable.",
  },
  {
    id: "rose-elixir",
    name: "Rose Mirage",
    type: "Body Elixir",
    collection: "Rose Mirage",
    theme: "rose",
    price: 39.99,
    image: roseElixir,
    description: "Luxurious body elixir infused with Bulgarian rose oil and golden jojoba. Leaves skin silky, radiant, and deeply nourished.",
  },
  {
    id: "rose-lotion",
    name: "Rose Mirage",
    type: "Body Lotion",
    collection: "Rose Mirage",
    theme: "rose",
    price: 34.99,
    image: roseLotion,
    description: "Velvety body lotion with rose extract and shea butter. Melts into skin for long-lasting hydration and a subtle floral glow.",
  },
  {
    id: "rose-cream",
    name: "Rose Mirage",
    type: "Body Lotion Cream",
    collection: "Rose Mirage",
    theme: "rose",
    price: 32.99,
    image: roseCream,
    description: "Rich cream formula with concentrated rose essence. Perfect for dry skin, leaving it supple and beautifully scented.",
  },
  {
    id: "mango-scrub",
    name: "Mango Desire",
    type: "Body Scrub",
    collection: "Mango Desire",
    theme: "sage",
    price: 27.99,
    image: mangoScrub,
    description: "Tropical mango sugar scrub that gently exfoliates while infusing skin with vitamins. Reveal your natural radiance.",
  },
  {
    id: "mango-gel",
    name: "Mango Desire",
    type: "Shower Gel",
    collection: "Mango Desire",
    theme: "sage",
    price: 24.99,
    image: mangoGel,
    description: "Refreshing shower gel with mango and aloe vera. Creates a rich lather that cleanses gently while awakening your senses.",
  },
  {
    id: "mango-lotion",
    name: "Mango Desire",
    type: "Body Lotion",
    collection: "Mango Desire",
    theme: "sage",
    price: 34.99,
    image: mangoLotion,
    description: "Nourishing body lotion with mango butter and vitamin E. Absorbs quickly, leaving skin soft and tropically scented.",
  },
  {
    id: "mango-mist",
    name: "Mango Desire",
    type: "Body Mist",
    collection: "Mango Desire",
    theme: "sage",
    price: 29.99,
    image: mangoMist,
    description: "Fresh and fruity body mist with green mango and bergamot notes. A burst of tropical joy in every spray.",
  },
  {
    id: "liberty-scrub",
    name: "Liberty Aura",
    type: "Body Scrub",
    collection: "Liberty Aura",
    theme: "teal",
    price: 27.99,
    image: libertyScrub,
    description: "Ocean-mineral enriched body scrub with sea salt crystals. Detoxifies and smooths skin for a refreshed, renewed feel.",
  },
  {
    id: "liberty-gel",
    name: "Liberty Aura",
    type: "Shower Gel",
    collection: "Liberty Aura",
    theme: "teal",
    price: 24.99,
    image: libertyGel,
    description: "Invigorating shower gel with marine extracts and cool mint. Transforms your shower into a rejuvenating spa ritual.",
  },
];

export const collections = [
  { name: "Rose Mirage", theme: "rose" as CollectionTheme, tagline: "Timeless Elegance" },
  { name: "Mango Desire", theme: "sage" as CollectionTheme, tagline: "Tropical Bliss" },
  { name: "Liberty Aura", theme: "teal" as CollectionTheme, tagline: "Ocean Freedom" },
];
