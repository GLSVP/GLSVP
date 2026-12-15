document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. CONFIGURATION & LOGIQUE AUDIO (MÉLANGE ALEATOIRE SANS REDONDANCE)
    // ==========================================================================
    const selectAudio = document.getElementById('select-audio');
    const audioSource = document.getElementById('audio-source');
    const fondSonore = document.getElementById('fond-sonore');

    const pistesAudio = [
        { fichier: "musiques_opt/Visiteurs.mp3", nom: "Visiteurs" },
        { fichier: "musiques_opt/Les_portes.mp3", nom: "Les portes" },
        { fichier: "musiques_opt/Broderie.mp3", nom: "Broderie" },
        { fichier: "musiques_opt/Menestrel.mp3", nom: "Menestrel" },
        { fichier: "musiques_opt/Le_passage.mp3", nom: "Le passage" },
        { fichier: "musiques_opt/Emile.mp3", nom: "Emile" },
        { fichier: "musiques_opt/Interdits.mp3", nom: "Interdits" },
    ];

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

        // Caler la musique à la seconde exacte sauvegardée
        if (tempsDebut > 0) {
            fondSonore.addEventListener('loadedmetadata', () => {
                fondSonore.currentTime = tempsDebut;
            }, { once: true });
        }

        // Ne relancer la lecture que si elle n'était pas en pause
        if (!etaitEnPause) {
            fondSonore.play().catch(() => {
                console.log("Lecture automatique bloquée par le navigateur. En attente d'un clic.");
                document.body.addEventListener('click', () => {
                    fondSonore.play();
                }, { once: true });
            });
        }
    }

    if (selectAudio && audioSource && fondSonore) {
        // Paramètres initiaux du lecteur
        fondSonore.volume = 0.35;
        fondSonore.playbackRate = 1;

        // Génération dynamique des options du menu déroulant
        selectAudio.innerHTML = '';
        pistesAudio.forEach(piste => {
            const option = document.createElement('option');
            option.value = piste.fichier;
            option.textContent = piste.nom;
            selectAudio.appendChild(option);
        });

        // Préparation de la playlist aléatoire
        melangerPlaylist();

        // Vérification d'une lecture en cours depuis la page précédente
        const fichierSauvegarde = sessionStorage.getItem('glsvp_audio_fichier');
        const tempsSauvegarde = parseFloat(sessionStorage.getItem('glsvp_audio_temps')) || 0;
        const etaitEnPause = sessionStorage.getItem('glsvp_audio_pause') === 'true';

        const pisteReprise = pistesAudio.find(p => p.fichier === fichierSauvegarde);

        if (pisteReprise) {
            // Synchroniser l'index de la playlist avec la piste reprise
            const indexReprise = fileDeLecture.findIndex(p => p.fichier === pisteReprise.fichier);
            if (indexReprise !== -1) indexActuelDansFile = indexReprise;
            
            chargerEtJouerMusique(pisteReprise, tempsSauvegarde, etaitEnPause);
        } else {
            // Premier chargement du site : lancement aléatoire normal
            const premierePiste = fileDeLecture[indexActuelDansFile];
            chargerEtJouerMusique(premierePiste);
        }

        // Sauvegarde automatique juste avant de changer de page
        window.addEventListener('beforeunload', () => {
            sessionStorage.setItem('glsvp_audio_fichier', selectAudio.value);
            sessionStorage.setItem('glsvp_audio_temps', fondSonore.currentTime);
            sessionStorage.setItem('glsvp_audio_pause', fondSonore.paused);
        });
        
        // Écouteur : Changement manuel par l'utilisateur
        selectAudio.addEventListener('change', (event) => {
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

        // Écouteur : Fin de piste -> Enchaînement automatique intelligent
        fondSonore.addEventListener('ended', () => {
            indexActuelDansFile++; 
            
            if (indexActuelDansFile >= fileDeLecture.length) {
                const dernierePisteFichier = fileDeLecture[fileDeLecture.length - 1].fichier;
                do {
                    melangerPlaylist();
                } while (fileDeLecture[0].fichier === dernierePisteFichier && fileDeLecture.length > 1);
            }

            const prochainePiste = fileDeLecture[indexActuelDansFile];
            chargerEtJouerMusique(prochainePiste);
        });
    }

    // ==========================================================================
    // 2. LOGIQUE DU DIAPORAMA GLOBAL (IMAGES ALÉATOIRES FLUIDES)
    // ==========================================================================
    // On s'assure que le tableau "images" existe via votre fichier externe images.js
    // On récupère le nom de la page via l'attribut data-page du <body> (par défaut : 'accueil')
    const pageActuelle = document.body.dataset.page || 'index';
    const images = (typeof catalogueImages !== 'undefined' && catalogueImages[pageActuelle])
        ? catalogueImages[pageActuelle]
        : [];

    if (images.length > 0) {
        const container = document.getElementById('bg-slideshow');
        
        if (container) {
            const layers = container.getElementsByClassName('slideshow-layer');
            let activeLayerIndex = 0;
            let currentIndex = 0;

            // Mélange initial du catalogue d'images
            images.sort(() => Math.random() - 0.5);
            
            if (layers.length > 0) {
                layers[activeLayerIndex].style.backgroundImage = `url('${images[0]}')`;
            }

            function preloadImage(url) {
                return new Promise((resolve) => {
                    const img = new Image();
                    img.src = url;
                    img.onload = () => resolve(url);
                });
            }

            setInterval(async () => {
                if (images.length === 0 || layers.length < 2) return;

                currentIndex = (currentIndex + 1) % images.length;
                const nextImageUrl = images[currentIndex];
                const nextLayerIndex = activeLayerIndex === 0 ? 1 : 0;

                await preloadImage(nextImageUrl);

                layers[nextLayerIndex].style.backgroundImage = `url('${nextImageUrl}')`;
                layers[activeLayerIndex].classList.remove('active');
                layers[nextLayerIndex].classList.add('active');

                activeLayerIndex = nextLayerIndex;
            }, 4000);
        }
    }


    // ==========================================================================
    // 3. LOGIQUE INTERNATIONALE (GESTION DE TRADUCTION SANS ONCLICK INLINE)
    // ==========================================================================
    let currentLang = localStorage.getItem('userLanguage') || 'fr';
    let translations = {};

    async function loadTranslations() {
    try {
        const response = await fetch('langue.json');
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

    window.changeLanguage = function(lang) {
    currentLang = lang;
    localStorage.setItem('userLanguage', lang);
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

    // Lancement initial des langues
    window.glsvpTranslationManager.ready = loadTranslations();

    // ======================================================================
    // 4. TABLEAU PÉRIODIQUE INTERACTIF
    // ======================================================================
    const elementTooltip = document.getElementById('element-tooltip');
    const chemicalElements = document.querySelectorAll('.periodic-header .chem-el');
    let activeChemicalElement = null;
    let tooltipPinned = false;

    function updateElementTooltip(element) {
        const symbol = element.textContent.trim().replace(/^\d+/, '');
        const translation = window.glsvpTranslationManager.getTranslation(`element_${symbol}`);
        const [name, ...descriptionParts] = (translation || '').split(' — ');
        const description = descriptionParts.join(' — ');

        elementTooltip.querySelector('.element-tooltip-symbol').textContent = symbol;
        elementTooltip.querySelector('.element-tooltip-name').textContent = name || symbol;
        elementTooltip.querySelector('.element-tooltip-description').textContent = description;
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
    window.addEventListener('glsvp-language-changed', () => {
        if (activeChemicalElement) {
            updateElementTooltip(activeChemicalElement);
            positionElementTooltip(activeChemicalElement);
        }
    });
    window.addEventListener('glsvp-translations-loaded', () => {
        if (activeChemicalElement) {
            updateElementTooltip(activeChemicalElement);
            positionElementTooltip(activeChemicalElement);
        }
    });

    // Redirection mobile passerelle
    const lienPasserelle = document.querySelector(".lien-passerelle");

    if (lienPasserelle) {
        lienPasserelle.addEventListener("click", (event) => {
            if (window.matchMedia("(max-width: 768px)").matches) {
                event.preventDefault();
                // Remplacez l'URL ci-dessous par le bon lien pour mobile
                const urlMobile = "https://passerelleportage.fr/qui-sommes-nous/#:~:text=Nous%20voyons";
                window.open(urlMobile, "_blank");
                }
        });
    }
});