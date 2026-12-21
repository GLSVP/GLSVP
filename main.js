// ==========================================================================
// 0. GOOGLE TAG / ANALYTICS (GTM-PVJ9SV59)
// ==========================================================================
(function () {
    const gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = 'https://googletagmanager.com';
    document.head.appendChild(gtmScript);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
})();
document.addEventListener('DOMContentLoaded', () => {
    const pageDirectories = ['experiences', 'competences', 'formations', 'projets'];
    const pathSegments = window.location.pathname.split('/').filter(Boolean);
    const rootDirectoryIndex = pathSegments.findIndex(segment => pageDirectories.includes(segment));
    const directoryDepth = rootDirectoryIndex === -1
        ? 0
        : pathSegments.length - rootDirectoryIndex - 1;
    const basePath = '../'.repeat(directoryDepth);

    function renderMainNavigation() {
        const navigation = document.querySelector('nav.discipline-link');
        if (!navigation) return;

        const groups = [
            {
                key: 'btn_experiences',
                label: 'Expériences',
                directory: 'experiences',
                periods: [
                    {
                        directory: '2022-2026',
                        key: 'btn_exp_period_2022_2026',
                        label: '2022 – 2026',
                        pages: [
                            ['exp-seelex.html', 'btn_exp_seelex', '02/2023–10/2026 | Consultant | SEELEX'],
                            ['exp-cea.html', 'btn_exp_cea', '04/2022–09/2022 | Ingénieur recherche | CEA']
                        ]
                    },
                    {
                        directory: '2018-2021',
                        key: 'btn_exp_period_2018_2021',
                        label: '2018 – 2021',
                        pages: [
                            ['exp-cegelec.html', 'btn_exp_cegelec', '06/2021–09/2021 | Ingénieur mise en service | Cegelec'],
                            ['exp-academie-guyane.html', 'btn_exp_academie_guyane', '01/2021 | Enseignant | Académie de Guyane'],
                            ['exp-compter.html', 'btn_exp_compter', '08/2020–12/2020 | Mise en service | Compte-R'],
                            ['exp-cnim.html', 'btn_exp_cnim', '01/2020–03/2020 | Mise en service | CNIM'],
                            ['exp-tereos.html', 'btn_exp_tereos', '05/2019–09/2019 | Coordinateur de chantier | Tereos']
                        ]
                    },
                    {
                        directory: '2013-2018',
                        key: 'btn_exp_period_2013_2018',
                        label: '2013 – 2018',
                        pages: [
                            ['exp-john-cockerill.html', 'btn_exp_john_cockerill', '06/2018–09/2018 | SAV | John Cockerill'],
                            ['exp-leroux-lotz.html', 'btn_exp_leroux_lotz', '07/2017–09/2017 | Supervision montage | Leroux et Lotz'],
                            ['exp-vyncke.html', 'btn_exp_vyncke', '11/2013–06/2017 | Field Supervisor | Vyncke'],
                            ['exp-weiss.html', 'btn_exp_weiss', '03/2013–08/2013 | Stage de fin d’étude | WEISS France']
                        ]
                    }
                ]
            },
            {
                key: 'btn_competences',
                label: 'Compétences techniques',
                directory: 'competences',
                pages: [
                    ['comp-automatisme.html', 'btn_comp_automatisme', 'Automatisme'],
                    ['comp-process.html', 'btn_comp_process', 'Process industriel'],
                    ['comp-qhse.html', 'btn_comp_qhse', 'QHSE']
                ]
            },
            {
                key: 'btn_formations',
                label: 'Formations et diplômes',
                directory: 'formations',
                pages: [
                    ['form-diplomes.html', 'btn_form_diplomes', 'Diplômes'],
                    ['form-habilitations.html', 'btn_form_habilitations', 'Habilitations']
                ]
            },
            {
                key: 'btn_projets',
                label: 'Projets et installations',
                directory: 'projets',
                pages: [
                    ['proj-nucleaire-spatial.html', 'btn_proj_nucleaire_spatial', 'Nucléaire et spatial'],
                    ['proj-energie-biomasse.html', 'btn_proj_energie_biomasse', 'Énergie et biomasse'],
                    ['proj-industrie-metallurgie.html', 'btn_proj_industrie_metallurgie', 'Industrie et métallurgie']
                ]
            }
        ];

        if (navigation.children.length === 0) {
            const homeLink = document.createElement('a');
            homeLink.href = `${basePath}index.html`;
            homeLink.className = 'btn-discipline';
            homeLink.dataset.translate = 'btn_accueil';
            homeLink.textContent = 'Accueil';
            navigation.appendChild(homeLink);

            groups.forEach(group => {
                const dropdown = document.createElement('div');
                dropdown.className = 'nav-dropdown';

                const toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'btn-discipline nav-dropdown-toggle';
                toggle.dataset.translate = group.key;
                toggle.textContent = group.label;
                toggle.setAttribute('aria-haspopup', 'true');
                toggle.setAttribute('aria-expanded', 'false');

                const menu = document.createElement('div');
                menu.className = 'nav-dropdown-menu';

                const addPageLink = (filename, translationKey, label, parent) => {
                    const link = document.createElement('a');
                    const directory = parent
                        ? `${group.directory}/${parent.directory}/`
                        : `${group.directory}/`;
                    link.href = `${basePath}${directory}${filename}`;
                    link.className = 'btn-discipline';
                    link.dataset.translate = translationKey;
                    link.textContent = label;
                    (parent ? parent.list : menu).appendChild(link);
                };

                if (group.periods) {
                    menu.classList.add('nav-experience-menu');
                    group.periods.forEach(period => {
                        const periodContainer = document.createElement('section');
                        periodContainer.className = 'nav-period';

                        const periodButton = document.createElement('button');
                        periodButton.type = 'button';
                        periodButton.className = 'nav-period-toggle';
                        periodButton.dataset.translate = period.key;
                        periodButton.textContent = period.label;
                        periodButton.setAttribute('aria-expanded', 'false');

                        const periodList = document.createElement('div');
                        periodList.className = 'nav-period-list';
                        periodList.id = `nav-period-${period.directory}`;
                        periodButton.setAttribute('aria-controls', periodList.id);

                        period.pages.forEach(([filename, translationKey, label]) => {
                            addPageLink(filename, translationKey, label, {
                                directory: period.directory,
                                list: periodList
                            });
                        });

                        periodContainer.append(periodButton, periodList);
                        menu.appendChild(periodContainer);
                    });
                } else {
                    group.pages.forEach(([filename, translationKey, label]) => {
                        addPageLink(filename, translationKey, label, null);
                    });
                }

                dropdown.append(toggle, menu);
                navigation.appendChild(dropdown);
            });
        }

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

        const directoryIndex = window.location.pathname.endsWith('/')
            && !pathSegments.some(segment => pageDirectories.includes(segment));
        const currentLinks = navigation.querySelectorAll('a[href]');
        currentLinks.forEach(link => {
            const linkPath = new URL(link.href, window.location.href).pathname;
            const isCurrentHome = link.dataset.translate === 'btn_accueil'
                && (pathSegments.length === 0
                    || pathSegments[pathSegments.length - 1] === 'index.html'
                    || directoryIndex);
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
                navigation.querySelectorAll('.nav-dropdown').forEach(other => {
                    other.classList.remove('is-open');
                    other.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
                });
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
            if (!navigation.contains(event.target)) {
                navigation.querySelectorAll('.nav-dropdown').forEach(dropdown => {
                    dropdown.classList.remove('is-open');
                    dropdown.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
                });
            }
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                navigation.querySelectorAll('.nav-dropdown').forEach(dropdown => {
                    dropdown.classList.remove('is-open');
                    dropdown.querySelector('.nav-dropdown-toggle').setAttribute('aria-expanded', 'false');
                });
            }
        });
    }

    renderMainNavigation();

    // ==========================================================================
    // 1. CONFIGURATION & LOGIQUE AUDIO (MÉLANGE ALEATOIRE SANS REDONDANCE)
    // ==========================================================================
    const selectAudio = document.getElementById('select-audio');
    const audioSource = document.getElementById('audio-source');
    const fondSonore = document.getElementById('fond-sonore');

    const pistesAudio = [
        { fichier: `${basePath}musiques_opt/Visiteurs.mp3`, nom: "Visiteurs" },
        { fichier: `${basePath}musiques_opt/Les_portes.mp3`, nom: "Les portes" },
        { fichier: `${basePath}musiques_opt/Broderie.mp3`, nom: "Broderie" },
        { fichier: `${basePath}musiques_opt/Menestrel.mp3`, nom: "Menestrel" },
        { fichier: `${basePath}musiques_opt/Le_passage.mp3`, nom: "Le passage" },
        { fichier: `${basePath}musiques_opt/Emile.mp3`, nom: "Emile" },
        { fichier: `${basePath}musiques_opt/Interdits.mp3`, nom: "Interdits" },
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

        const pisteReprise = pistesAudio.find(
            piste => identifiantAudio(piste.fichier) === identifiantAudio(fichierSauvegarde || '')
        );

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
            sessionStorage.setItem('glsvp_audio_fichier', identifiantAudio(selectAudio.value));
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