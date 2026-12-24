// Catalogue complet des images utilisées par les diaporamas.
const imagePathSegments = window.location.pathname.split('/').filter(Boolean);
const imageRootDirectoryIndex = imagePathSegments.findIndex(
  segment => ['en','experiences', 'competences', 'formations', 'projets'].includes(segment),
);
const imageHasTrailingSlash = window.location.pathname.endsWith('/');
const imageDirectoryDepth = imageRootDirectoryIndex === -1
  ? 0
  : imagePathSegments.length - imageRootDirectoryIndex - (imageHasTrailingSlash ? 0 : 1);
const imageBasePath = '../'.repeat(imageDirectoryDepth);
const imagesDiaporama = Array.from(
  { length: 333 },
  (_, i) => `${imageBasePath}images_webp/diapo-${i + 1}.webp`,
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
  "comp-automatisme": imagesDiaporama,
  "comp-process": imagesDiaporama,
  "comp-electricite": imagesDiaporama,
  "comp-instrumentation": imagesDiaporama,
  "comp-qhse": imagesDiaporama,
  "form-diplomes": imagesDiaporama,
  "form-habilitations": imagesDiaporama,
  "proj-nucleaire-spatial": imagesDiaporama,
  "proj-energie-biomasse": imagesDiaporama,
  "proj-industrie-metallurgie": imagesDiaporama,
  flng: imagesDiaporama,
};
