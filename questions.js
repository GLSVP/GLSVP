import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
    addDoc,
    collection,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    where
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
    apiKey: 'AIzaSyB_zsi5L4Km4rqZuSXw8GaW3xjKXT1BgdI',
    authDomain: 'portfolio-glsvp.firebaseapp.com',
    projectId: 'portfolio-glsvp',
    storageBucket: 'portfolio-glsvp.firebasestorage.app',
    messagingSenderId: '624028875519',
    appId: '1:624028875519:web:3b0199cb38a832988a2aca'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const page = window.location.pathname.split('/').filter(Boolean).pop() || 'index.html';
const questionCollection = collection(db, 'questions');
const questionsQuery = query(questionCollection, where('page', '==', page));
const list = document.querySelector('#questions-list');
const listStatus = document.querySelector('#questions-list-status');
const form = document.querySelector('#questions-form');
const formStatus = document.querySelector('#questions-form-status');
const title = document.querySelector('#questions-title');
const nameInput = form.elements.namedItem('name');
const messageInput = form.elements.namedItem('message');
const submitButton = form.querySelector('button[type="submit"]');

const fallbackTranslations = {
    questions_date_pending: 'Date en cours d’enregistrement…',
    questions_empty: 'Aucune question pour le moment. Soyez le premier !',
    questions_empty_input: 'Veuillez saisir une question.',
    questions_load_error: 'Impossible de charger les questions pour le moment.',
    questions_loading: 'Chargement des questions…',
    questions_message_placeholder: 'Votre question (500 caractères maximum)',
    questions_message_too_long: 'La question ne doit pas dépasser 500 caractères.',
    questions_name_placeholder: 'Prénom / pseudo ou entreprise (facultatif)',
    questions_name_too_long: 'Le nom ne doit pas dépasser 80 caractères.',
    questions_publish_error: 'La publication a échoué. Veuillez réessayer.',
    questions_published: 'Votre question a été publiée.',
    questions_submitting: 'Publication en cours…',
    questions_submit: 'Publier la question',
    questions_title: 'Questions / Commentaires :',
    questions_visitor: 'Visiteur'
};
const dateLocales = {
    de: 'de-DE',
    en: 'en-GB',
    es: 'es-ES',
    fr: 'fr-FR',
    nl: 'nl-NL',
    pt: 'pt-BR'
};
let questions = null;
let loadingFailed = false;
let formStatusKey = '';

function translate(key) {
    const manager = window.glsvpTranslationManager;
    return manager?.getTranslation?.(key) || fallbackTranslations[key] || key;
}

function setFormStatus(key) {
    formStatusKey = key;
    formStatus.textContent = key ? translate(key) : '';
}

function renderQuestions(snapshot) {
    questions = snapshot.docs
        .map((questionDocument) => ({
            id: questionDocument.id,
            ...questionDocument.data()
        }))
        .sort((a, b) => {
            const timeA = a.createdAt?.toMillis?.() ?? 0;
            const timeB = b.createdAt?.toMillis?.() ?? 0;
            return timeA - timeB || a.id.localeCompare(b.id);
        });
    loadingFailed = false;
    updateQuestionsDisplay();
}

function updateQuestionsDisplay() {
    list.replaceChildren();
    if (loadingFailed) {
        listStatus.textContent = translate('questions_load_error');
        return;
    }
    if (questions === null) {
        listStatus.textContent = translate('questions_loading');
        return;
    }
    if (questions.length === 0) {
        listStatus.textContent = translate('questions_empty');
        return;
    }

    listStatus.textContent = '';
    questions.forEach((question) => {
        const entry = document.createElement('article');
        entry.className = 'question-entry';

        const header = document.createElement('header');
        const author = document.createElement('strong');
        author.textContent = question.name || translate('questions_visitor');

        const date = document.createElement('time');
        const createdAt = question.createdAt?.toDate?.();
        if (createdAt) {
            date.dateTime = createdAt.toISOString();
            const language = window.glsvpTranslationManager?.getCurrentLanguage?.()
                || document.documentElement.lang
                || 'fr';
            date.textContent = new Intl.DateTimeFormat(dateLocales[language] || 'fr-FR', {
                dateStyle: 'medium',
                timeStyle: 'short'
            }).format(createdAt);
        } else {
            date.textContent = translate('questions_date_pending');
        }

        const message = document.createElement('p');
        message.textContent = question.message || '';
        header.append(author, date);
        entry.append(header, message);
        list.append(entry);
    });
}

function refreshTranslations() {
    title.textContent = translate('questions_title');
    nameInput.placeholder = translate('questions_name_placeholder');
    nameInput.setAttribute('aria-label', translate('questions_name_placeholder'));
    messageInput.placeholder = translate('questions_message_placeholder');
    messageInput.setAttribute('aria-label', translate('questions_message_placeholder'));
    submitButton.textContent = translate('questions_submit');
    updateQuestionsDisplay();
    if (formStatusKey) {
        formStatus.textContent = translate(formStatusKey);
    }
}

window.addEventListener('glsvp-translations-loaded', refreshTranslations);
window.addEventListener('glsvp-language-changed', refreshTranslations);
refreshTranslations();

onSnapshot(questionsQuery, renderQuestions, (error) => {
    console.error('Impossible de charger les questions :', error);
    loadingFailed = true;
    updateQuestionsDisplay();
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!message) {
        setFormStatus('questions_empty_input');
        messageInput.focus();
        return;
    }
    if (message.length > 500) {
        setFormStatus('questions_message_too_long');
        messageInput.focus();
        return;
    }
    if (name.length > 80) {
        setFormStatus('questions_name_too_long');
        nameInput.focus();
        return;
    }

    submitButton.disabled = true;
    setFormStatus('questions_submitting');

    try {
        await addDoc(questionCollection, {
            page,
            name: name || 'Visiteur',
            message,
            createdAt: serverTimestamp()
        });
        form.reset();
        setFormStatus('questions_published');
    } catch (error) {
        console.error('Impossible de publier la question :', error);
        setFormStatus('questions_publish_error');
    } finally {
        submitButton.disabled = false;
    }
});
