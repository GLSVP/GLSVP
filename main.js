document.addEventListener('DOMContentLoaded', () => {
    const pageDirectories = ['en','experiences', 'competences', 'formations', 'projets'];
    const pathSegments = window.location.pathname.split('/').filter(Boolean);
    const rootDirectoryIndex = pathSegments.findIndex(segment => pageDirectories.includes(segment));
    const hasTrailingSlash = window.location.pathname.endsWith('/');
    const directoryDepth = rootDirectoryIndex === -1
        ? 0
        : pathSegments.length - rootDirectoryIndex - (hasTrailingSlash ? 0 : 1);
    const basePath = '../'.repeat(directoryDepth);

    // ==========================================================================
    // 1. NAVIGATION PRINCIPALE (ÉTAT ACTIF & MENUS DÉROULANTS)
    // ==========================================================================
    function initMainNavigation() {
        const navigation = document.querySelector('nav.discipline-link');
        if (!navigation) return;

        navigation.querySelectorAll('.active').forEach(element => element.classList.remove('active'));
        navigation.querySelectorAll('[aria-current="page"]').forEach(
            element => element.removeAttribute('aria-current')
        );
        navigation.querySelectorAll('.nav-dropdown').forEach(dropdown => {
            dropdown.classList.remove('is-open');
            dropdown.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
        });
        navigation.querySelectorAll('.nav-period').forEach(period => {
            period.classList.remove('active', 'is-open');
            period.querySelector('.nav-period-toggle').setAttribute('aria-expanded', 'false');
        });

        const isHomeUrl = hasTrailingSlash
            && (rootDirectoryIndex === -1 || rootDirectoryIndex === pathSegments.length - 1);

        navigation.querySelectorAll('a[href]').forEach(link => {
            const linkPath = new URL(link.href, window.location.href).pathname;
            const isCurrentHome = link.dataset.translate === 'btn_accueil'
                && (pathSegments.length === 0
                    || pathSegments[pathSegments.length - 1] === 'index.html'
                    || isHomeUrl);
            if (linkPath !== window.location.pathname && !isCurrentHome) return;

            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
            const dropdown = link.closest('.nav-dropdown');
            if (!dropdown) return;

            dropdown.querySelector('.nav-dropdown-toggle').classList.add('active');
            const period = link.closest('.nav-period');
            if (period) {
                period.classList.add('active', 'is-open');
                period.querySelector('.nav-period-toggle').classList.add('active');
                period.querySelector('.nav-period-toggle').setAttribute('aria-expanded', 'true');
            }
            dropdown.classList.add('is-open');
            dropdown.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'true');
        });

        navigation.querySelectorAll('.nav-period-toggle').forEach(periodButton => {
            periodButton.addEventListener('click', () => {
                const period = periodButton.closest('.nav-period');
                const menu = period.closest('.nav-dropdown-menu');
                const shouldOpen = !period.classList.contains('is-open');
                menu.querySelectorAll('.nav-period').forEach(other => {
                    other.classList.remove('is-open');
                    other.querySelector('.nav-period-toggle').setAttribute('aria-expanded', 'false');
                });
                period.classList.toggle('is-open', shouldOpen);
                periodButton.setAttribute('aria-expanded', String(shouldOpen));
            });
        });

        const closeAllDropdowns = () => {
            navigation.querySelectorAll('.nav-dropdown').forEach(dropdown => {
                dropdown.classList.remove('is-open');
                dropdown.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
            });
        };

        navigation.querySelectorAll('.nav-dropdown').forEach(dropdown => {
            const toggle = dropdown.querySelector('.nav-dropdown-toggle');
            const setOpen = open => {
                dropdown.classList.toggle('is-open', open);
                toggle.setAttribute('aria-expanded', String(open));
            };
            toggle.addEventListener('click', event => {
                if (event.detail > 0
                    && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    return;
                }
                const shouldOpen = !dropdown.classList.contains('is-open');
                closeAllDropdowns();
                setOpen(shouldOpen);
            });
            dropdown.addEventListener('pointerenter', event => {
                if (event.pointerType === 'mouse'
                    && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    navigation.querySelectorAll('.nav-dropdown').forEach(other => {
                        if (other !== dropdown) {
                            other.classList.remove('is-open');
                            other.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
                        }
                    });
                    setOpen(true);
                }
            });
            dropdown.addEventListener('pointerleave', event => {
                if (event.pointerType === 'mouse'
                    && window.matchMedia('(hover: hover) and (pointer: fine)').matches
                    && !dropdown.contains(document.activeElement)) {
                    setOpen(false);
                }
            });
            dropdown.addEventListener('focusout', event => {
                if (!dropdown.contains(event.relatedTarget)) setOpen(false);
            });
        });

        document.addEventListener('click', event => {
            if (!navigation.contains(event.target)) closeAllDropdowns();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeAllDropdowns();
        });
    }

    initMainNavigation();

    // ==========================================================================
    // 2. LOGIQUE AUDIO (MÉLANGE ALÉATOIRE SANS REDONDANCE)
    // ==========================================================================
    const selectAudio = document.getElementById('select-audio');
    const audioSource = document.getElementById('audio-source');
    const fondSonore = document.getElementById('fond-sonore');

    const pistesAudio = [
        { fichier: `${basePath}musiques_opt/Visiteurs.mp3`, nom: 'Visiteurs' },
        { fichier: `${basePath}musiques_opt/Les_portes.mp3`, nom: 'Les portes' },
        { fichier: `${basePath}musiques_opt/Broderie.mp3`, nom: 'Broderie' },
        { fichier: `${basePath}musiques_opt/Menestrel.mp3`, nom: 'Menestrel' },
        { fichier: `${basePath}musiques_opt/Le_passage.mp3`, nom: 'Le passage' },
        { fichier: `${basePath}musiques_opt/Emile.mp3`, nom: 'Emile' },
        { fichier: `${basePath}musiques_opt/Interdits.mp3`, nom: 'Interdits' },
    ];
    const identifiantAudio = fichier => fichier.replace(/^(\.\.\/)+/, '');

    let fileDeLecture = [];
    let indexActuelDansFile = 0;

    function melangerPlaylist() {
        fileDeLecture = [...pistesAudio];
        for (let i = fileDeLecture.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [fileDeLecture[i], fileDeLecture[j]] = [fileDeLecture[j], fileDeLecture[i]];
        }
        indexActuelDansFile = 0;
    }

    function chargerEtJouerMusique(piste, tempsDebut = 0, etaitEnPause = false) {
        if (!selectAudio || !audioSource || !fondSonore) return;
        selectAudio.value = piste.fichier;
        audioSource.src = piste.fichier;
        fondSonore.load();

        if (tempsDebut > 0) {
            fondSonore.addEventListener('loadedmetadata', () => {
                fondSonore.currentTime = tempsDebut;
            }, { once: true });
        }

        if (!etaitEnPause) {
            fondSonore.play().catch(() => {
                document.body.addEventListener('click', () => {
                    fondSonore.play();
                }, { once: true });
            });
        }
    }

    if (selectAudio && audioSource && fondSonore) {
        fondSonore.volume = 0.35;
        fondSonore.playbackRate = 1;

        selectAudio.innerHTML = '';
        pistesAudio.forEach(piste => {
            const option = document.createElement('option');
            option.value = piste.fichier;
            option.textContent = piste.nom;
            selectAudio.appendChild(option);
        });

        melangerPlaylist();

        const fichierSauvegarde = sessionStorage.getItem('glsvp_audio_fichier');
        const tempsSauvegarde = parseFloat(sessionStorage.getItem('glsvp_audio_temps')) || 0;
        const etaitEnPause = sessionStorage.getItem('glsvp_audio_pause') === 'true';

        const pisteReprise = pistesAudio.find(
            piste => identifiantAudio(piste.fichier) === identifiantAudio(fichierSauvegarde || '')
        );

        if (pisteReprise) {
            const indexReprise = fileDeLecture.findIndex(p => p.fichier === pisteReprise.fichier);
            if (indexReprise !== -1) indexActuelDansFile = indexReprise;
            chargerEtJouerMusique(pisteReprise, tempsSauvegarde, etaitEnPause);
        } else {
            chargerEtJouerMusique(fileDeLecture[indexActuelDansFile]);
        }

        window.addEventListener('beforeunload', () => {
            sessionStorage.setItem('glsvp_audio_fichier', identifiantAudio(selectAudio.value));
            sessionStorage.setItem('glsvp_audio_temps', fondSonore.currentTime);
            sessionStorage.setItem('glsvp_audio_pause', fondSonore.paused);
        });

        selectAudio.addEventListener('change', event => {
            const nouvellePisteFichier = event.target.value;
            const pisteTrouvee = pistesAudio.find(p => p.fichier === nouvellePisteFichier);

            if (pisteTrouvee) {
                const indexDansFile = fileDeLecture.findIndex(p => p.fichier === nouvellePisteFichier);
                if (indexDansFile !== -1) {
                    indexActuelDansFile = indexDansFile;
                }
                chargerEtJouerMusique(pisteTrouvee);
            }
        });

        fondSonore.addEventListener('ended', () => {
            indexActuelDansFile++;

            if (indexActuelDansFile >= fileDeLecture.length) {
                const dernierePisteFichier = fileDeLecture[fileDeLecture.length - 1].fichier;
                do {
                    melangerPlaylist();
                } while (fileDeLecture[0].fichier === dernierePisteFichier && fileDeLecture.length > 1);
            }

            chargerEtJouerMusique(fileDeLecture[indexActuelDansFile]);
        });
    }

    // ==========================================================================
    // 3. DIAPORAMA GLOBAL (20 IMAGES ALÉATOIRES PAR PAGE POUR LIMITER LE RÉSEAU)
    // ==========================================================================
    const pageActuelle = document.body.dataset.page || 'index';
    const cataloguePage = (typeof catalogueImages !== 'undefined' && catalogueImages[pageActuelle])
        ? [...catalogueImages[pageActuelle]]
        : [];

    if (cataloguePage.length > 0) {
        const container = document.getElementById('bg-slideshow');

        if (container) {
            const layers = container.getElementsByClassName('slideshow-layer');
            let activeLayerIndex = 0;
            let currentIndex = 0;

            for (let i = cataloguePage.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [cataloguePage[i], cataloguePage[j]] = [cataloguePage[j], cataloguePage[i]];
            }
            const images = cataloguePage.slice(0, 20);

            if (layers.length > 0) {
                layers[activeLayerIndex].style.backgroundImage = `url('${images[0]}')`;
            }

            function preloadImage(url) {
                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => resolve(url);
                    img.onerror = () => reject(new Error(`Image introuvable : ${url}`));
                    img.src = url;
                });
            }

            setInterval(async () => {
                if (images.length < 2 || layers.length < 2) return;

                currentIndex = (currentIndex + 1) % images.length;
                const nextImageUrl = images[currentIndex];
                const nextLayerIndex = activeLayerIndex === 0 ? 1 : 0;

                try {
                    await preloadImage(nextImageUrl);
                    layers[nextLayerIndex].style.backgroundImage = `url('${nextImageUrl}')`;
                    layers[activeLayerIndex].classList.remove('active');
                    layers[nextLayerIndex].classList.add('active');
                    activeLayerIndex = nextLayerIndex;
                } catch {
                    // Ignore l'image défaillante et continue au cycle suivant
                }
            }, 4000);
        }
    }

    // ==========================================================================
    // 4. LOGIQUE INTERNATIONALE (SYNCHRONISÉE AVEC L'URL POUR LE SEO)
    // ==========================================================================
    const isEnglishPath = rootDirectoryIndex !== -1 && pathSegments[rootDirectoryIndex] === 'en';
    const dynamicLanguages = ['pt', 'de', 'es', 'nl'];
    const savedLanguage = localStorage.getItem('userLanguage');

    let currentLang = isEnglishPath
        ? 'en'
        : (dynamicLanguages.includes(savedLanguage) ? savedLanguage : 'fr');

    localStorage.setItem('userLanguage', currentLang);
    let translations = {};

    function getLocalizedUrl(targetLang) {
        const subSegments = rootDirectoryIndex === -1
            ? []
            : pathSegments.slice(isEnglishPath ? rootDirectoryIndex + 1 : rootDirectoryIndex);

        if (subSegments.length > 0 && subSegments[subSegments.length - 1] === 'index.html') {
            subSegments.pop();
        }

        const relativeTarget = subSegments.join('/');
        return targetLang === 'en'
            ? `${basePath}en/${relativeTarget}`
            : `${basePath}${relativeTarget}`;
    }

    function getSavedTranslationEdits() {
        const saved = localStorage.getItem('glsvp_translation_edits');
        if (!saved) return {};
        try {
            const edits = JSON.parse(saved);
            return edits && typeof edits === 'object' && !Array.isArray(edits) ? edits : {};
        } catch (error) {
            console.error('Impossible de lire les traductions modifiées:', error);
            return {};
        }
    }

    function applyTranslations(lang) {
        const elementsToTranslate = document.querySelectorAll('[data-translate]');
        elementsToTranslate.forEach(element => {
            const key = element.getAttribute('data-translate');
            if (translations[lang] && Object.prototype.hasOwnProperty.call(translations[lang], key)) {
                element.textContent = translations[lang][key];
            }
        });
        document.documentElement.lang = lang;
    }

    async function loadTranslations() {
        try {
            const response = await fetch(`${basePath}langue.json`);
            if (!response.ok) throw new Error('Erreur de chargement du fichier de langues');
            translations = await response.json();

            const savedEdits = getSavedTranslationEdits();
            Object.keys(savedEdits).forEach(lang => {
                if (!translations[lang] || !savedEdits[lang] || typeof savedEdits[lang] !== 'object') return;
                Object.keys(savedEdits[lang]).forEach(key => {
                    if (Object.prototype.hasOwnProperty.call(translations[lang], key)
                        && typeof savedEdits[lang][key] === 'string') {
                        translations[lang][key] = savedEdits[lang][key];
                    }
                });
            });

            applyTranslations(currentLang);
            window.dispatchEvent(new CustomEvent('glsvp-translations-loaded'));
        } catch (error) {
            console.error('Impossible de charger les traductions:', error);
        }
    }

    window.changeLanguage = function (lang) {
        const isEditMode = new URLSearchParams(window.location.search).get('edit') === 'true';
        localStorage.setItem('userLanguage', lang);

        if (!isEditMode) {
            if (lang === 'en' && !isEnglishPath) {
                window.location.href = getLocalizedUrl('en');
                return;
            }
            if (lang !== 'en' && isEnglishPath) {
                window.location.href = getLocalizedUrl(lang);
                return;
            }
        }

        currentLang = lang;
        applyTranslations(lang);
        window.dispatchEvent(new CustomEvent('glsvp-language-changed', { detail: { lang } }));
    };

    window.glsvpTranslationManager = {
        ready: null,
        getTranslations: () => translations,
        getCurrentLanguage: () => currentLang,
        getTranslation: key => translations[currentLang]?.[key] || null,
        setTranslation: (lang, key, value) => {
            if (!translations[lang]
                || !Object.prototype.hasOwnProperty.call(translations[lang], key)
                || typeof value !== 'string') {
                throw new Error(`Clé de traduction inconnue ou valeur invalide : ${lang}.${key}`);
            }

            translations[lang][key] = value;
            const edits = getSavedTranslationEdits();
            if (!edits[lang] || typeof edits[lang] !== 'object') edits[lang] = {};
            edits[lang][key] = value;
            localStorage.setItem('glsvp_translation_edits', JSON.stringify(edits));
        }
    };

    window.glsvpTranslationManager.ready = loadTranslations();

    // ==========================================================================
    // 5. TABLEAU PÉRIODIQUE INTERACTIF
    // ==========================================================================
    const elementTooltip = document.getElementById('element-tooltip');
    const chemicalElements = document.querySelectorAll('.periodic-header .chem-el');
    let activeChemicalElement = null;
    let tooltipPinned = false;

    function updateElementTooltip(element) {
        const symbol = element.textContent.trim().replace(/^\d+/, '');
        const translation = window.glsvpTranslationManager.getTranslation(`element_${symbol}`);
        const [name, ...descriptionParts] = (translation || '').split(' — ');
        const description = descriptionParts.join(' — ');

        elementTooltip.querySelector('.element-tooltip-name').textContent = name || symbol;
        element.setAttribute('aria-label', [symbol, name, description].filter(Boolean).join(' — '));
    }

    function positionElementTooltip(element) {
        const bounds = element.getBoundingClientRect();
        const tooltipBounds = elementTooltip.getBoundingClientRect();
        const margin = 12;
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
        const maxLeft = Math.max(margin, viewportWidth - tooltipBounds.width - margin);
        const left = Math.min(
            Math.max(margin, bounds.left + bounds.width / 2 - tooltipBounds.width / 2),
            maxLeft
        );
        const maxTop = Math.max(margin, window.innerHeight - tooltipBounds.height - margin);
        const aboveTop = bounds.top - tooltipBounds.height - margin;
        const top = aboveTop >= margin
            ? aboveTop
            : Math.min(Math.max(margin, bounds.bottom + margin), maxTop);

        elementTooltip.style.left = `${left}px`;
        elementTooltip.style.top = `${top}px`;
    }

    function showElementTooltip(element, pinned) {
        activeChemicalElement = element;
        tooltipPinned = pinned;
        updateElementTooltip(element);
        elementTooltip.classList.add('is-visible');
        elementTooltip.setAttribute('aria-hidden', 'false');
        positionElementTooltip(element);
    }

    function hideElementTooltip() {
        activeChemicalElement = null;
        tooltipPinned = false;
        elementTooltip.classList.remove('is-visible');
        elementTooltip.setAttribute('aria-hidden', 'true');
    }

    chemicalElements.forEach(element => {
        element.tabIndex = 0;
        element.setAttribute('role', 'button');
        element.setAttribute('aria-describedby', 'element-tooltip');

        element.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse') showElementTooltip(element, false);
        });
        element.addEventListener('pointerleave', event => {
            if (event.pointerType === 'mouse' && !tooltipPinned
                && document.activeElement !== element) {
                hideElementTooltip();
            }
        });
        element.addEventListener('focus', () => showElementTooltip(element, false));
        element.addEventListener('blur', () => {
            if (!tooltipPinned) hideElementTooltip();
        });
        element.addEventListener('click', () => showElementTooltip(element, true));
    });

    document.addEventListener('click', event => {
        if (activeChemicalElement && !event.target.closest('.chem-el')) {
            hideElementTooltip();
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && activeChemicalElement) hideElementTooltip();
    });
    window.addEventListener('resize', () => {
        if (activeChemicalElement) positionElementTooltip(activeChemicalElement);
    });
    ['glsvp-language-changed', 'glsvp-translations-loaded'].forEach(eventName => {
        window.addEventListener(eventName, () => {
            if (activeChemicalElement) {
                updateElementTooltip(activeChemicalElement);
                positionElementTooltip(activeChemicalElement);
            }
        });
    });

    // Redirection mobile Passerelle Portage
    const lienPasserelle = document.querySelector('.lien-passerelle');

    if (lienPasserelle) {
        lienPasserelle.addEventListener('click', event => {
            if (window.matchMedia('(max-width: 768px)').matches) {
                event.preventDefault();
                const urlMobile = 'https://passerelleportage.fr/qui-sommes-nous/#:~:text=Nous%20voyons';
                window.open(urlMobile, '_blank');
            }
        });
    }
});
