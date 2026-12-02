export type Category = "Hot Coffee" | "Cold Coffee" | "Signature Drinks" | "Frappes" | "Desserts" | "Bakery";

export const categories: Category[] = ["Hot Coffee", "Cold Coffee", "Signature Drinks", "Frappes", "Desserts", "Bakery"];

export type Model =
  | { kind: "cup"; surface: string; art: number; accent?: string }
  | { kind: "glass"; base: string; swirl: string; ice: number; fill: number; foam?: string; accent?: string }
  | { kind: "plate"; food: "tart" | "cheesecake" | "tiramisu" | "croissant" | "cookie" | "loaf" };

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  tastes: string;
  size: string;
  featured?: boolean;
  model: Model;
};

const ESPRESSO = "#2a1409";
const LATTE = "#b0763f";
const MOCHA = "#4a2614";
const MILK = "#f1e2c9";
const CARAMEL = "#c9822f";

export const products: Product[] = [
  { id: "cappuccino", name: "Classic Cappuccino", category: "Hot Coffee", price: 4.8, featured: true, size: "180 ml",
    description: "A double shot under a deep cap of silky microfoam.", tastes: "Cocoa, toasted hazelnut, warm milk",
    model: { kind: "cup", surface: "#9c6534", art: 1 } },
  { id: "vanilla-latte", name: "Vanilla Latte", category: "Hot Coffee", price: 5.4, featured: true, size: "300 ml",
    description: "Espresso and steamed milk with vanilla bean syrup we make in-house.", tastes: "Vanilla bean, cream, soft caramel",
    model: { kind: "cup", surface: LATTE, art: 0.85, accent: "#ead6ae" } },
  { id: "spanish-latte", name: "Spanish Latte", category: "Hot Coffee", price: 5.6, featured: true, size: "240 ml",
    description: "Espresso folded into steamed milk and condensed milk.", tastes: "Dulce de leche, roasted almond",
    model: { kind: "cup", surface: "#a86f3a", art: 0.7, accent: CARAMEL } },
  { id: "flat-white", name: "Flat White", category: "Hot Coffee", price: 4.6, size: "160 ml",
    description: "Two ristretto shots with a thin, glossy layer of milk.", tastes: "Milk chocolate, stone fruit",
    model: { kind: "cup", surface: "#7f4d27", art: 0.55 } },

  { id: "iced-americano", name: "Iced Americano", category: "Cold Coffee", price: 4.4, featured: true, size: "350 ml",
    description: "A double shot opened up over cold water and clear ice.", tastes: "Dark cherry, cacao nib, clean finish",
    model: { kind: "glass", base: ESPRESSO, swirl: "#5b2f15", ice: 5, fill: 0.82 } },
  { id: "cold-coffee", name: "Cold Coffee", category: "Cold Coffee", price: 4.9, featured: true, size: "400 ml",
    description: "Chilled espresso shaken with whole milk until it turns velvety.", tastes: "Toffee, cold cream, roasted malt",
    model: { kind: "glass", base: "#7d4a24", swirl: MILK, ice: 4, fill: 0.86 } },
  { id: "cold-brew-tonic", name: "Cold Brew Tonic", category: "Cold Coffee", price: 5.8, size: "350 ml",
    description: "Eighteen-hour cold brew floated over bitter tonic and orange peel.", tastes: "Orange zest, quinine, dark sugar",
    model: { kind: "glass", base: "#3a1c0c", swirl: "#d99a4e", ice: 5, fill: 0.8, accent: "#e48a2c" } },

  { id: "caramel-macchiato", name: "Caramel Macchiato", category: "Signature Drinks", price: 5.9, featured: true, size: "350 ml",
    description: "Vanilla milk marked with espresso and finished with slow-cooked caramel.", tastes: "Burnt sugar, vanilla, espresso",
    model: { kind: "glass", base: "#c79a63", swirl: ESPRESSO, ice: 3, fill: 0.86, foam: MILK, accent: CARAMEL } },
  { id: "smoked-maple", name: "Smoked Maple Latte", category: "Signature Drinks", price: 6.4, size: "280 ml",
    description: "Espresso, steamed milk and maple syrup smoked over applewood.", tastes: "Campfire, maple, brown butter",
    model: { kind: "cup", surface: "#8b5429", art: 0.9, accent: "#b4661f" } },
  { id: "nine-bar-cortado", name: "Ninth Bar Cortado", category: "Signature Drinks", price: 5.2, size: "120 ml",
    description: "Our house blend cut with an equal measure of warm milk.", tastes: "Dark honey, walnut, long finish",
    model: { kind: "cup", surface: "#6d4021", art: 0.6 } },

  { id: "mocha-frappe", name: "Mocha Frappe", category: "Frappes", price: 6.2, featured: true, size: "450 ml",
    description: "Espresso, dark chocolate and ice blended thick, under whipped cream.", tastes: "Dark chocolate, coffee, cream",
    model: { kind: "glass", base: MOCHA, swirl: "#8a5a36", ice: 0, fill: 0.88, foam: MILK, accent: "#2a1409" } },
  { id: "chocolate-frappuccino", name: "Chocolate Frappuccino", category: "Frappes", price: 6.5, featured: true, size: "450 ml",
    description: "Blended chocolate, milk and coffee with cocoa shavings on top.", tastes: "Cocoa, malt, sweet cream",
    model: { kind: "glass", base: "#3b1d10", swirl: "#6f4228", ice: 0, fill: 0.88, foam: "#ecd9bd", accent: "#1d0e07" } },
  { id: "caramel-frappe", name: "Salted Caramel Frappe", category: "Frappes", price: 6.3, size: "450 ml",
    description: "Espresso and ice blended with salted caramel sauce.", tastes: "Sea salt, caramel, cold milk",
    model: { kind: "glass", base: "#a8713a", swirl: "#dfb577", ice: 0, fill: 0.88, foam: MILK, accent: CARAMEL } },

  { id: "chocolate-tart", name: "Dark Chocolate Tart", category: "Desserts", price: 6.8, size: "One slice",
    description: "70% ganache in a crisp cocoa shell with a pinch of sea salt.", tastes: "Bitter chocolate, sea salt",
    model: { kind: "plate", food: "tart" } },
  { id: "basque-cheesecake", name: "Basque Cheesecake", category: "Desserts", price: 7.2, size: "One slice",
    description: "Baked hot until the top caramelises and the centre stays soft.", tastes: "Burnt top, vanilla, cream",
    model: { kind: "plate", food: "cheesecake" } },
  { id: "tiramisu", name: "Espresso Tiramisu", category: "Desserts", price: 7.4, size: "One portion",
    description: "Savoiardi soaked in our espresso, layered with mascarpone.", tastes: "Espresso, mascarpone, cocoa",
    model: { kind: "plate", food: "tiramisu" } },

  { id: "croissant", name: "Butter Croissant", category: "Bakery", price: 3.9, size: "One piece",
    description: "Laminated over three days and baked every morning.", tastes: "Cultured butter, crisp layers",
    model: { kind: "plate", food: "croissant" } },
  { id: "sea-salt-cookie", name: "Sea Salt Cookie", category: "Bakery", price: 3.4, size: "One piece",
    description: "Brown butter dough with dark chocolate chunks and flaked salt.", tastes: "Brown butter, chocolate, salt",
    model: { kind: "plate", food: "cookie" } },
  { id: "banana-loaf", name: "Banana Walnut Loaf", category: "Bakery", price: 4.2, size: "One slice",
    description: "A dense, moist slice, toasted to order if you like.", tastes: "Ripe banana, walnut, cinnamon",
    model: { kind: "plate", food: "loaf" } },
];

export const productById = (id: string) => products.find((p) => p.id === id);
