import { JetBrains_Mono, Pirata_One, Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
});
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
// Police gothique du glitch : changer ici pour en essayer une autre.
const gothic = Pirata_One({ variable: "--font-gothic-face", subsets: ["latin"], weight: "400" });

/** Variables de polices à poser sur le conteneur des pages publiques. */
export const landingFonts = `${playfair.variable} ${jetbrains.variable} ${gothic.variable}`;
