(function () {
    const languageOptions = [
        { code: 'fr', label: 'FR Français' },
        { code: 'en', label: 'GB English' },
        { code: 'pt', label: 'BR Português' },
        { code: 'de', label: 'DE Deutsch' },
        { code: 'es', label: 'ES Español' },
        { code: 'nl', label: 'NL Nederlands' }
    ];
    const editQuery = new URLSearchParams(window.location.search).get('edit') === 'true';
    let panelOpen = editQuery;
    let editingEnabled = editQuery && sessionStorage.getItem('glsvp_editor_enabled') !== 'false';
    let toolbar;
    let languageSelect;
    let languageLabel;
    let editButton;
    let status;

    function updateUrl() {
        const url = new URL(window.location.href);
        if (panelOpen) {
            url.searchParams.set('edit', 'true');
        } else {
            url.searchParams.delete('edit');
        }
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }

    function updateContenteditable() {
        document.querySelectorAll('[data-translate]').forEach(element => {
            if (editingEnabled) {
                element.setAttribute('contenteditable', 'true');
                element.setAttribute('spellcheck', 'false');
            } else {
                element.removeAttribute('contenteditable');
                element.removeAttribute('spellcheck');
            }
        });
        editButton.textContent = editingEnabled ? 'Désactiver l’édition' : 'Activer l’édition';
        editButton.setAttribute('aria-pressed', String(editingEnabled));
    }

    function updateLanguage(lang) {
        const option = languageOptions.find(item => item.code === lang);
        if (!option) return;
        languageSelect.value = lang;
        languageLabel.textContent = `Langue active : ${option.label}`;
    }

    function setPanelOpen(open) {
        panelOpen = open;
        toolbar.hidden = !panelOpen;
        if (panelOpen) {
            editingEnabled = true;
            sessionStorage.setItem('glsvp_editor_enabled', 'true');
        } else {
            editingEnabled = false;
        }
        updateContenteditable();
        updateUrl();
    }

    function createToolbar() {
        const style = document.createElement('style');
        style.textContent = `
            #glsvp-editor-toolbar {
                position: fixed;
                z-index: 2147483647;
                right: 12px;
                bottom: 12px;
                display: flex;
                align-items: center;
                gap: 8px;
                max-width: calc(100vw - 24px);
                padding: 8px 10px;
                border: 1px solid rgba(255, 255, 255, .18);
                border-radius: 8px;
                background: rgba(25, 28, 35, .94);
                box-shadow: 0 3px 14px rgba(0, 0, 0, .28);
                color: #fff;
                font: 12px/1.3 Arial, sans-serif;
            }
            #glsvp-editor-toolbar[hidden] { display: none; }
            #glsvp-editor-toolbar button, #glsvp-editor-toolbar select {
                border: 1px solid #687080;
                border-radius: 5px;
                padding: 6px 8px;
                background: #343a46;
                color: #fff;
                font: inherit;
                cursor: pointer;
            }
            #glsvp-editor-toolbar button:hover, #glsvp-editor-toolbar select:hover {
                background: #454d5c;
            }
            #glsvp-editor-language { white-space: nowrap; }
            #glsvp-editor-status { max-width: 180px; }
            [data-translate][contenteditable="true"]:hover {
                outline: 1px dashed #e6a700;
                outline-offset: 2px;
                cursor: text;
            }
            @media (max-width: 700px) {
                #glsvp-editor-toolbar {
                    right: 8px;
                    bottom: 8px;
                    left: 8px;
                    flex-wrap: wrap;
                    justify-content: center;
                    max-width: none;
                }
            }
        `;
        document.head.appendChild(style);

        toolbar = document.createElement('div');
        toolbar.id = 'glsvp-editor-toolbar';
        toolbar.hidden = true;

        languageLabel = document.createElement('span');
        languageLabel.id = 'glsvp-editor-language';

        languageSelect = document.createElement('select');
        languageSelect.setAttribute('aria-label', 'Choisir la langue à éditer');
        languageOptions.forEach(option => {
            const item = document.createElement('option');
            item.value = option.code;
            item.textContent = option.label;
            languageSelect.appendChild(item);
        });

        editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.addEventListener('click', () => {
            editingEnabled = !editingEnabled;
            sessionStorage.setItem('glsvp_editor_enabled', String(editingEnabled));
            updateContenteditable();
        });

        const downloadButton = document.createElement('button');
        downloadButton.type = 'button';
        downloadButton.textContent = 'Télécharger les traductions (JSON)';
        downloadButton.addEventListener('click', downloadTranslations);

        const resetButton = document.createElement('button');
        resetButton.type = 'button';
        resetButton.textContent = 'Réinitialiser (JSON)';
        resetButton.addEventListener('click', () => {
            localStorage.removeItem('glsvp_translation_edits');
            window.location.reload();
        });

        status = document.createElement('span');
        status.id = 'glsvp-editor-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');

        toolbar.append(languageLabel, languageSelect, editButton, downloadButton, resetButton, status);
        document.body.appendChild(toolbar);

        languageSelect.addEventListener('change', () => {
            if (typeof window.changeLanguage === 'function') {
                window.changeLanguage(languageSelect.value);
            }
        });
    }

    function downloadTranslations() {
        const manager = window.glsvpTranslationManager;
        if (!manager) {
            status.textContent = 'Traductions indisponibles.';
            return;
        }
        const contents = `${JSON.stringify(manager.getTranslations(), null, 2)}\n`;
        const blob = new Blob([contents], { type: 'application/json;charset=utf-8' });
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = 'langue.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        status.textContent = 'Fichier langue.json téléchargé.';
    }

    function persistEditedTranslation(event) {
        if (!editingEnabled || !event.target.matches('[data-translate]')) return;
        const element = event.target;
        const key = element.getAttribute('data-translate');
        const manager = window.glsvpTranslationManager;
        try {
            manager.setTranslation(manager.getCurrentLanguage(), key, element.textContent);
            status.textContent = 'Modification enregistrée.';
        } catch (error) {
            console.error('Impossible d’enregistrer la traduction modifiée :', error);
            status.textContent = 'Erreur : modification non enregistrée.';
        }
    }

    function preserveEditQuery(event) {
        if (!panelOpen || !(event.target instanceof Element)) return;
        const link = event.target.closest('a[href]');
        if (!link || link.getAttribute('href').startsWith('#')) return;
        const destination = new URL(link.getAttribute('href'), window.location.href);
        if (destination.origin !== window.location.origin || !/\.html?$/i.test(destination.pathname)) return;
        destination.searchParams.set('edit', 'true');
        link.href = destination.href;
    }

    function preventEditedLinkNavigation(event) {
        if (!editingEnabled || !(event.target instanceof Element)) return;
        const editableLink = event.target.closest('a[data-translate][contenteditable="true"]');
        if (editableLink) event.preventDefault();
    }

    async function initialize() {
        const manager = window.glsvpTranslationManager;
        if (!manager) return;
        await manager.ready;

        createToolbar();
        updateLanguage(manager.getCurrentLanguage());
        toolbar.hidden = !panelOpen;
        updateContenteditable();

        window.addEventListener('glsvp-language-changed', event => updateLanguage(event.detail.lang));
        document.addEventListener('input', persistEditedTranslation);
        document.addEventListener('click', preventEditedLinkNavigation, true);
        document.addEventListener('click', preserveEditQuery, true);
        document.addEventListener('keydown', event => {
            if (event.ctrlKey && !event.altKey && !event.metaKey && event.key.toLowerCase() === 'e') {
                event.preventDefault();
                setPanelOpen(!panelOpen);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', initialize);
})();
