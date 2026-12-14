// Catalogue complet des images utilisées par les diaporamas.
const imagesDiaporama = Array.from(
  { length: 333 },
  (_, i) => `images_webp/diapo-${i + 1}.webp`,
);

const catalogueImages = {
  index: imagesDiaporama,
  "exp-seelex": imagesDiaporama,
  "exp-cea": imagesDiaporama,
  "exp-cegelec": imagesDiaporama,
  "exp-academie-guyane": imagesDiaporama,
  "exp-compter": imagesDiaporama,
  "exp-cnim": imagesDiaporama,
  "exp-tereos": imagesDiaporama,
  "exp-john-cockerill": imagesDiaporama,
  "exp-leroux-lotz": imagesDiaporama,
  "exp-vyncke": imagesDiaporama,
  "exp-weiss": imagesDiaporama,
  flng: imagesDiaporama,
  geopolitique: imagesDiaporama,
};
