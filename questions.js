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
const page = window.location.pathname.split('/').pop();
const questionCollection = collection(db, 'questions');
const questionsQuery = query(questionCollection, where('page', '==', page));
const list = document.querySelector('#questions-list');
const listStatus = document.querySelector('#questions-list-status');
const form = document.querySelector('#questions-form');
const formStatus = document.querySelector('#questions-form-status');

function renderQuestions(snapshot) {
    const questions = snapshot.docs
        .map((questionDocument) => ({
            id: questionDocument.id,
            ...questionDocument.data()
        }))
        .sort((a, b) => {
            const timeA = a.createdAt?.toMillis?.() ?? 0;
            const timeB = b.createdAt?.toMillis?.() ?? 0;
            return timeA - timeB || a.id.localeCompare(b.id);
        });

    list.replaceChildren();
    if (questions.length === 0) {
        listStatus.textContent = 'Aucune question pour le moment. Soyez le premier !';
        return;
    }

    listStatus.textContent = '';
    questions.forEach((question) => {
        const entry = document.createElement('article');
        entry.className = 'question-entry';

        const header = document.createElement('header');
        const author = document.createElement('strong');
        author.textContent = question.name || 'Visiteur';

        const date = document.createElement('time');
        const createdAt = question.createdAt?.toDate?.();
        if (createdAt) {
            date.dateTime = createdAt.toISOString();
            date.textContent = new Intl.DateTimeFormat('fr-FR', {
                dateStyle: 'medium',
                timeStyle: 'short'
            }).format(createdAt);
        } else {
            date.textContent = 'Date en cours d’enregistrement…';
        }

        const message = document.createElement('p');
        message.textContent = question.message || '';
        header.append(author, date);
        entry.append(header, message);
        list.append(entry);
    });
}

onSnapshot(questionsQuery, renderQuestions, (error) => {
    console.error('Impossible de charger les questions :', error);
    listStatus.textContent = 'Impossible de charger les questions pour le moment.';
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nameInput = form.elements.namedItem('name');
    const messageInput = form.elements.namedItem('message');
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!message) {
        formStatus.textContent = 'Veuillez saisir une question.';
        messageInput.focus();
        return;
    }
    if (message.length > 500) {
        formStatus.textContent = 'La question ne doit pas dépasser 500 caractères.';
        messageInput.focus();
        return;
    }
    if (name.length > 80) {
        formStatus.textContent = 'Le nom ne doit pas dépasser 80 caractères.';
        nameInput.focus();
        return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    formStatus.textContent = 'Publication en cours…';

    try {
        await addDoc(questionCollection, {
            page,
            name: name || 'Visiteur',
            message,
            createdAt: serverTimestamp()
        });
        form.reset();
        formStatus.textContent = 'Votre question a été publiée.';
    } catch (error) {
        console.error('Impossible de publier la question :', error);
        formStatus.textContent = 'La publication a échoué. Veuillez réessayer.';
    } finally {
        submitButton.disabled = false;
    }
});
