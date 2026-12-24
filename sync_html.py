#!/usr/bin/env python3
"""Synchronise les blocs communs et corrige le HTML sur toutes les pages du site."""

import html
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
EXCLUDED_FILES = {"googleef307a398e12bc6d.html"}
CSS_VERSION = "4.0"

ELEMENTS = [
    (1, 1, "alkali", "Hydrogène", "H"),
    (18, 1, "noble", "Hélium", "He"),
    (1, 2, "alkali", "Lithium", "Li"),
    (2, 2, "alkaline", "Béryllium", "Be"),
    (13, 2, "boron-group", "Bore", "B"),
    (14, 2, "carbon-group", "Carbone", "C"),
    (15, 2, "pnictogen", "Azote", "N"),
    (16, 2, "chalcogen", "Oxygène", "O"),
    (17, 2, "halogen", "Fluor", "F"),
    (18, 2, "noble", "Néon", "Ne"),
    (1, 3, "alkali", "Sodium", "Na"),
    (2, 3, "alkaline", "Magnésium", "Mg"),
    (13, 3, "boron-group", "Aluminium", "Al"),
    (14, 3, "carbon-group", "Silicium", "Si"),
    (15, 3, "pnictogen", "Phosphore", "P"),
    (16, 3, "chalcogen", "Soufre", "S"),
    (17, 3, "halogen", "Chlore", "Cl"),
    (18, 3, "noble", "Argon", "Ar"),
    (1, 4, "alkali", "Potassium", "K"),
    (2, 4, "alkaline", "Calcium", "Ca"),
    (3, 4, "transition", "Scandium", "Sc"),
    (4, 4, "transition", "Titane", "Ti"),
    (5, 4, "transition", "Vanadium", "V"),
    (6, 4, "transition", "Chrome", "Cr"),
    (7, 4, "transition", "Manganèse", "Mn"),
    (8, 4, "transition", "Fer", "Fe"),
    (9, 4, "transition", "Cobalt", "Co"),
    (10, 4, "transition", "Nickel", "Ni"),
    (11, 4, "transition", "Cuivre", "Cu"),
    (12, 4, "transition", "Zinc", "Zn"),
    (13, 4, "boron-group", "Gallium", "Ga"),
    (14, 4, "carbon-group", "Germanium", "Ge"),
    (15, 4, "pnictogen", "Arsenic", "As"),
    (16, 4, "chalcogen", "Sélénium", "Se"),
    (17, 4, "halogen", "Brome", "Br"),
    (18, 4, "noble", "Krypton", "Kr"),
]

TRACKS = [
    ("Menestrel.mp3", "Menestrel"),
    ("Les_portes.mp3", "Les portes"),
    ("Broderie.mp3", "Broderie"),
    ("Visiteurs.mp3", "Visiteurs"),
    ("Le_passage.mp3", "Le passage"),
    ("Interdits.mp3", "Interdits"),
    ("Emile.mp3", "Emile"),
]

def build_top_nav(base: str) -> str:
    return f"""    <div class="top-floating-nav">
        <div class="dropdown lang-floating-box">
            <button class="lang-link">Langues</button>
            <div class="dropdown-content">
                <a href="#" data-lang="en">GB English</a>
                <a href="#" data-lang="pt">BR Português</a>
                <a href="#" data-lang="fr">FR Français</a>
                <a href="#" data-lang="de">DE Deutsch</a>
                <a href="#" data-lang="es">ES Español</a>
                <a href="#" data-lang="nl">NL Nederlands</a>
            </div>
        </div>

        <div class="dropdown cv-floating-box">
            <button class="btn-cv">
                <span data-translate="cv_btn">Bouton CV</span>
            </button>
            <div class="dropdown-content">
                <a href="{base}CV_GLSVP-fr.pdf" target="_blank">Version Française (PDF)</a>
                <a href="{base}CV_GLSVP-eng.pdf" target="_blank">English Version (PDF)</a>
                <a href="{base}diplomes_details.pdf" target="_blank">Détails Diplômes (PDF)</a>
            </div>
        </div>

        <div class="dropdown contact-floating-box">
            <button class="btn-cv">
                <span data-translate="contact_btn">Me contacter</span>
            </button>
            <div class="dropdown-content">
                <a href="mailto:gael.steinbach@gmail.com" class="contact-link">
                    <svg class="contact-icon contact-icon-email" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                        <path d="M2 3h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill="#fff"/>
                        <path d="M1.5 4 8 9l6.5-5" fill="none" stroke="#4285f4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M1.5 4 8 9" fill="none" stroke="#ea4335" stroke-width="1.7" stroke-linecap="round"/>
                        <path d="m8 9 6.5-5" fill="none" stroke="#34a853" stroke-width="1.7" stroke-linecap="round"/>
                        <path d="M1.5 12V4" fill="none" stroke="#fbbc04" stroke-width="1.7" stroke-linecap="round"/>
                        <path d="M14.5 12V4" fill="none" stroke="#4285f4" stroke-width="1.7" stroke-linecap="round"/>
                    </svg>
                    <span>gael.steinbach@gmail.com</span>
                </a>
                <a href="https://www.linkedin.com/in/ga%C3%ABl-steinbach-0364835b/" target="_blank" rel="noopener noreferrer" class="contact-link">
                    <svg class="contact-icon contact-icon-linkedin" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                        <circle cx="8" cy="5" r="2.5" fill="none" stroke="#0a66c2" stroke-width="1.6"/>
                        <path d="M3.5 14c.35-2.6 2.1-4 4.5-4s4.15 1.4 4.5 4" fill="none" stroke="#0a66c2" stroke-width="1.6" stroke-linecap="round"/>
                    </svg>
                    <span>LinkedIn</span>
                </a>
                <a href="tel:+33616131771" class="contact-link">
                    <svg class="contact-icon contact-icon-phone" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                        <path d="M4.2 1.5h2.1l1 3.2-1.6 1.4a10.1 10.1 0 0 0 4.2 4.2l1.4-1.6 3.2 1v2.1a1.7 1.7 0 0 1-1.8 1.7A11.2 11.2 0 0 1 2.5 3.3 1.7 1.7 0 0 1 4.2 1.5Z" fill="none" stroke="#22c55e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span>+33 6 16 13 17 71</span>
                </a>
            </div>
        </div>
        </div>\n\n"""

def build_header(base: str) -> str:
    tiles = "\n".join(

        f'        <div class="chem-el {cls}" style="--c: {col}; --r: {row};" data-element-name="{name}"><span>{idx}</span>{sym}</div>'
        for idx, (col, row, cls, name, sym) in enumerate(ELEMENTS, start=1)
    )
    return f"""    <header class="periodic-header">
        <video autoplay loop muted playsinline class="bg-video">
            <source src="{base}videos_opt/Flamme.mp4" type="video/mp4">
        </video>
        <p class="header-slogan" data-translate="title" style="position: absolute; top: 20px;">Vers l'infini et l'au-delà</p>
{tiles}
        <p class="periodic-hint" data-translate="periodic_hint">Survolez les cases pour en savoir plus</p>
    </header>
    <div id="element-tooltip" class="element-tooltip" role="tooltip" aria-hidden="true">
        <span class="element-tooltip-name"></span>
    </div>\n\n"""


def build_nav(base: str) -> str:
    return f"""    <nav class="discipline-link" aria-label="Navigation principale">
        <a href="{base}index.html" class="btn-discipline" data-translate="btn_accueil">Accueil</a>

        <div class="nav-dropdown">
            <button type="button" class="btn-discipline nav-dropdown-toggle" data-translate="btn_experiences" aria-haspopup="true" aria-expanded="false">Expériences</button>
            <div class="nav-dropdown-menu nav-experience-menu">
                <section class="nav-period">
                    <button type="button" class="nav-period-toggle" data-translate="btn_exp_period_2022_2026" aria-expanded="false" aria-controls="nav-period-2022-2026">2022 – 2026</button>
                    <div class="nav-period-list" id="nav-period-2022-2026">
                        <a href="{base}experiences/2022-2026/exp-seelex.html" class="btn-discipline" data-translate="btn_exp_seelex">02/2023–10/2026 | Consultant | SEELEX</a>
                        <a href="{base}experiences/2022-2026/exp-cea.html" class="btn-discipline" data-translate="btn_exp_cea">04/2022–09/2022 | Ingénieur recherche | CEA</a>
                    </div>
                </section>
                <section class="nav-period">
                    <button type="button" class="nav-period-toggle" data-translate="btn_exp_period_2018_2021" aria-expanded="false" aria-controls="nav-period-2018-2021">2018 – 2021</button>
                    <div class="nav-period-list" id="nav-period-2018-2021">
                        <a href="{base}experiences/2018-2021/exp-cegelec.html" class="btn-discipline" data-translate="btn_exp_cegelec">06/2021–09/2021 | Cadre scientifique / Ingénieur mise en service | Cegelec Projet espace</a>
                        <a href="{base}experiences/2018-2021/exp-academie-guyane.html" class="btn-discipline" data-translate="btn_exp_academie_guyane">01/2021 | Enseignant contractuel Physique/Chimie | Académie de Guyane</a>
                        <a href="{base}experiences/2018-2021/exp-compter.html" class="btn-discipline" data-translate="btn_exp_compter">08/2020–12/2020 | Ingénieur / Technicien mise en service | Compte-R</a>
                        <a href="{base}experiences/2018-2021/exp-cnim.html" class="btn-discipline" data-translate="btn_exp_cnim">01/2020–03/2020 | Responsable mise en service | CNIM</a>
                        <a href="{base}experiences/2018-2021/exp-tereos.html" class="btn-discipline" data-translate="btn_exp_tereos">05/2019–09/2019 | Coordinateur de chantier | Tereos</a>
                    </div>
                </section>
                <section class="nav-period">
                    <button type="button" class="nav-period-toggle" data-translate="btn_exp_period_2013_2018" aria-expanded="false" aria-controls="nav-period-2013-2018">2013 – 2018</button>
                    <div class="nav-period-list" id="nav-period-2013-2018">
                        <a href="{base}experiences/2013-2018/exp-john-cockerill.html" class="btn-discipline" data-translate="btn_exp_john_cockerill">06/2018–09/2018 | Ingénieur service après-vente | John Cockerill</a>
                        <a href="{base}experiences/2013-2018/exp-leroux-lotz.html" class="btn-discipline" data-translate="btn_exp_leroux_lotz">07/2017–09/2017 | Assistance supervision montage et mise en route | Leroux et Lotz</a>
                        <a href="{base}experiences/2013-2018/exp-vyncke.html" class="btn-discipline" data-translate="btn_exp_vyncke">11/2013–06/2017 | International Field Supervisor / Engineer | Vyncke</a>
                        <a href="{base}experiences/2013-2018/exp-weiss.html" class="btn-discipline" data-translate="btn_exp_weiss">03/2013–08/2013 | Stage de fin d’étude | WEISS France</a>
                    </div>
                </section>
            </div>
        </div>

        <div class="nav-dropdown">
            <button type="button" class="btn-discipline nav-dropdown-toggle" data-translate="btn_competences" aria-haspopup="true" aria-expanded="false">Compétences techniques</button>
            <div class="nav-dropdown-menu">
                <a href="{base}competences/comp-automatisme.html" class="btn-discipline" data-translate="btn_comp_automatisme">Automatisme</a>
                <a href="{base}competences/comp-process.html" class="btn-discipline" data-translate="btn_comp_process">Process industriel</a>
                <a href="{base}competences/comp-qhse.html" class="btn-discipline" data-translate="btn_comp_qhse">QHSE</a>
                <a href="{base}competences/comp-electricite.html" class="btn-discipline" data-translate="btn_comp_elec">Electricité</a>
                <a href="{base}competences/comp-instrumentation.html" class="btn-discipline" data-translate="btn_comp_instru">Instrumentation</a>
              </div>
        </div>

        <div class="nav-dropdown">
            <button type="button" class="btn-discipline nav-dropdown-toggle" data-translate="btn_formations" aria-haspopup="true" aria-expanded="false">Formations et diplômes</button>
            <div class="nav-dropdown-menu">
                <a href="{base}formations/form-diplomes.html" class="btn-discipline" data-translate="btn_form_diplomes">Diplômes</a>
                <a href="{base}formations/form-habilitations.html" class="btn-discipline" data-translate="btn_form_habilitations">Habilitations</a>
            </div>
        </div>

        <div class="nav-dropdown">
            <button type="button" class="btn-discipline nav-dropdown-toggle" data-translate="btn_projets" aria-haspopup="true" aria-expanded="false">Projets et installations</button>
            <div class="nav-dropdown-menu">
                <a href="{base}projets/proj-nucleaire-spatial.html" class="btn-discipline" data-translate="btn_proj_nucleaire_spatial">Nucléaire et spatial</a>
                <a href="{base}projets/proj-energie-biomasse.html" class="btn-discipline" data-translate="btn_proj_energie_biomasse">Énergie et biomasse</a>
                <a href="{base}projets/proj-industrie-metallurgie.html" class="btn-discipline" data-translate="btn_proj_industrie_metallurgie">Industrie et métallurgie</a>
            </div>
        </div>
    </nav>"""


def build_audio_bar(base: str) -> str:
    options = "\n".join(
        f'                <option value="{base}musiques_opt/{fname}">{label}</option>'
        for fname, label in TRACKS
    )
    return f"""    <!-- Sélecteur musical & Lecteur audio intégré -->
    <div class="choix-musique">
        <div class="groupe-audio-gauche">
            <label for="select-audio" data-translate="music_label" style="color: #fff; margin-left: 4px;">Bonjour, ...</label>
            <select id="select-audio">
{options}
            </select>
            <br>
            <audio id="fond-sonore" controls>
                <source id="audio-source" src="{base}musiques_opt/Menestrel.mp3" type="audio/mpeg">
            </audio>
        </div>
        <div class="video-centre">
            <video autoplay loop muted playsinline src="{base}videos_opt/Videoalu.mp4"></video>
        </div>
        <a href="https://passerelleportage.fr" target="_blank" class="lien-passerelle">
            <img src="{base}logo-passerelle.png" alt="Passerelle Portage" class="logo-passerelle">
        </a>
    </div>\n\n"""


def load_french_translations() -> dict[str, str]:
    lang_file = ROOT / "langue.json"
    data = json.loads(lang_file.read_text(encoding="utf-8"))
    return data.get("fr", {})


def apply_french_json(content: str, fr_texts: dict[str, str]) -> str:
    pattern = re.compile(
        r'<([a-zA-Z0-9-]+)([^>]*\bdata-translate="([^"]+)"[^>]*)>[^<]*</\1>'
    )

    def replace_tag(match: re.Match) -> str:
        tag, attrs, key = match.group(1), match.group(2), match.group(3)
        if key not in fr_texts:
            return match.group(0)
        escaped_text = html.escape(fr_texts[key], quote=False)
        return f"<{tag}{attrs}>{escaped_text}</{tag}>"

    return pattern.sub(replace_tag, content)

def sync_file(html_path: Path, fr_texts: dict[str, str]) -> None:
    depth = len(html_path.relative_to(ROOT).parts) - 1
    base = "../" * depth
    content = html_path.read_text(encoding="utf-8")

    # 1. Ajout du DOCTYPE si absent
    if not content.lstrip().lower().startswith("<!doctype html>"):
        content = "<!DOCTYPE html>\n" + content.lstrip()

    # 2. Mise à jour de la version CSS
    content = re.sub(r'(href="[^"]*style\.css)\?v=[^"]*"', rf'\1?v={CSS_VERSION}"', content)

    # 3. Synchronisation de tous les textes français depuis langue.json
    content = apply_french_json(content, fr_texts)

    # 4. Remplacement des 4 blocs communs
    content = re.sub(
        r'\s*<div class="top-floating-nav">.*?(?=\s*<!--\s*En-tête|\s*<header class="periodic-header">)',
        "\n" + build_top_nav(base),
        content,
        count=1,
        flags=re.DOTALL,
    )
    content = re.sub(
        r'\s*(?:<!--\s*En-tête Vidéo principal\s*-->\s*)?<header class="periodic-header">.*?(?=\s*<!--\s*Premier Main|\s*<main>)',
        "\n    <!-- En-tête Vidéo principal -->\n" + build_header(base),
        content,
        count=1,
        flags=re.DOTALL,
    )
    content = re.sub(
        r'\s*<nav class="discipline-link"[^>]*>.*?</nav>',
        "\n" + build_nav(base),
        content,
        count=1,
        flags=re.DOTALL,
    )
    content = re.sub(
        r'\s*(?:<!--\s*Sélecteur musical[^>]*-->\s*)?<div class="choix-musique">.*?(?=\s*<!--\s*(?:Pied de page|CHARGEMENT DES LOGIQUES))',
        "\n" + build_audio_bar(base),
        content,
        count=1,
        flags=re.DOTALL,
    )

    html_path.write_text(content, encoding="utf-8")
    print(f"OK : {html_path.relative_to(ROOT)}")

SITE_URL = "https://glsvp.github.io/GLSVP"


def inject_hreflang(content: str, rel_posix: str) -> str:
    page_path = "" if rel_posix == "index.html" else rel_posix
    fr_url = f"{SITE_URL}/{page_path}"
    en_url = f"{SITE_URL}/en/{page_path}"
    hreflang_block = (
        f'    <link rel="alternate" hreflang="fr" href="{fr_url}">\n'
        f'    <link rel="alternate" hreflang="en" href="{en_url}">\n'
        f'    <link rel="alternate" hreflang="x-default" href="{fr_url}">\n'
    )
    content = re.sub(r'\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?', "\n", content)
    return content.replace("</head>", f"{hreflang_block}</head>", 1)

def translate_english_static_html(content: str) -> str:
    def translate_jsonld(match: re.Match) -> str:
        data = json.loads(match.group(1))
        data["jobTitle"] = "Commissioning Engineer & International Site Supervisor"
        data["knowsAbout"] = [
            "Industrial commissioning",
            "Siemens and Schneider automation",
            "Biomass boilers and superheated steam",
            "Nuclear energy and space",
            "Instrumentation and PID control",
            "QHSE",
        ]
        return f'<script type="application/ld+json">\n{json.dumps(data, ensure_ascii=False, indent=2)}\n</script>'

    content = re.sub(
        r'<script type="application/ld\+json">\s*(\{.*?\})\s*</script>',
        translate_jsonld,
        content,
        count=1,
        flags=re.DOTALL,
    )

    replacements = [
        ('<button class="lang-link">Langues</button>', '<button class="lang-link">Languages</button>'),
        ('Détails Diplômes (PDF)', 'Degree Details (PDF)'),
        ('alt="Illustration professionnelle"', 'alt="Professional illustration"'),
        ('aria-label="Navigation principale"', 'aria-label="Main navigation"'),
        ('Chargement des questions…', 'Loading questions…'),
        ('Prénom / pseudo ou entreprise (facultatif)', 'First name / nickname or company (optional)'),
        ('Votre question (500 caractères maximum)', 'Your question (500 characters maximum)'),
        ('>Publier la question</button>', '>Post question</button>'),
    ]
    for fr_str, en_str in replacements:
        content = content.replace(fr_str, en_str)

    return content


def sync_english_file(fr_html_path: Path, en_texts: dict[str, str]) -> None:
    rel_path = fr_html_path.relative_to(ROOT)
    rel_posix = rel_path.as_posix()
    en_html_path = ROOT / "en" / rel_path
    en_html_path.parent.mkdir(parents=True, exist_ok=True)

    depth_en = len(rel_path.parts)
    base_en = "../" * depth_en
    en_nav_base = "../" * (depth_en - 1)
    page_path = "" if rel_posix == "index.html" else rel_posix
    page_key = "index" if rel_posix == "index.html" else rel_path.stem
    en_url = f"{SITE_URL}/en/{page_path}"

    content = fr_html_path.read_text(encoding="utf-8")
    content = re.sub(r'<html lang="[^"]+">', '<html lang="en">', content, count=1)
    content = re.sub(r'(<link rel="canonical" href=")[^"]+(")', rf"\1{en_url}\2", content, count=1)
    content = re.sub(r'(<meta property="og:url" content=")[^"]+(")', rf"\1{en_url}\2", content, count=1)
    for selector, value in (
        ('name="description"', en_texts[f"{page_key}_description"]),
        ('property="og:title"', en_texts[f"{page_key}_title"]),
        ('property="og:description"', en_texts[f"{page_key}_description"]),
    ):
        content, replacements = re.subn(
            rf'(<meta {selector} content=")[^"]*(")',
            lambda match: f'{match.group(1)}{html.escape(value, quote=True)}{match.group(2)}',
            content,
            count=1,
        )
        if replacements != 1:
            raise ValueError(f"Balise meta {selector} introuvable dans {rel_path}")

    # Décalage d'un niveau des chemins relatifs locaux
    content = re.sub(
        r'((?:href|src)=")((?:\.\./)*(?:style\.css|home\.jpg|images\.js|main\.js|editor\.js|questions\.js))',
        r"\1../\2",
        content,
    )
    content = content.replace("images_webp/", "../images_webp/")

    # Traduction des textes et régénération des 4 blocs communs avec base_en
    content = apply_french_json(content, en_texts)
    content = re.sub(
        r'\s*<div class="top-floating-nav">.*?(?=\s*<!--\s*En-tête|\s*<header class="periodic-header">)',
        "\n" + build_top_nav(base_en),
        content,
        count=1,
        flags=re.DOTALL,
    )
    content = re.sub(
        r'\s*(?:<!--\s*En-tête Vidéo principal\s*-->\s*)?<header class="periodic-header">.*?(?=\s*<!--\s*Premier Main|\s*<main>)',
        "\n    <!-- En-tête Vidéo principal -->\n" + build_header(base_en),
        content,
        count=1,
        flags=re.DOTALL,
    )
    content = re.sub(
        r'\s*<nav class="discipline-link"[^>]*>.*?</nav>',
        "\n" + build_nav(en_nav_base),
        content,
        count=1,
        flags=re.DOTALL,
    )
    content = re.sub(
        r'\s*(?:<!--\s*Sélecteur musical[^>]*-->\s*)?<div class="choix-musique">.*?(?=\s*<!--\s*(?:Pied de page|CHARGEMENT DES LOGIQUES))',
        "\n" + build_audio_bar(base_en),
        content,
        count=1,
        flags=re.DOTALL,
    )

    # Forcer la langue anglaise par défaut à l'ouverture d'une page /en/
    init_en_script = "    <script>if (!localStorage.getItem('userLanguage')) localStorage.setItem('userLanguage', 'en');</script>\n"
    content = content.replace('<script src="../', f'{init_en_script}    <script src="../', 1)

    content = translate_english_static_html(content)
    en_html_path.write_text(content, encoding="utf-8")


    en_html_path.write_text(content, encoding="utf-8")
    print(f"OK [EN] : {en_html_path.relative_to(ROOT)}")

from datetime import date

def generate_sitemap(html_files: list[Path]) -> None:
    today = date.today().isoformat()
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']

    for prefix, is_en in [("", False), ("/en", True)]:
        for html_path in html_files:
            rel_posix = html_path.relative_to(ROOT).as_posix()
            if rel_posix == "index.html":
                loc = f"{SITE_URL}{prefix}/"
                priority = "0.9" if is_en else "1.0"
            else:
                loc = f"{SITE_URL}{prefix}/{rel_posix}"
                priority = "0.7" if rel_posix.startswith("experiences/") else "0.8"

            lines.extend([
                "  <url>",
                f"    <loc>{loc}</loc>",
                f"    <lastmod>{today}</lastmod>",
                f"    <priority>{priority}</priority>",
                "  </url>",
            ])

    lines.append("</urlset>\n")
    (ROOT / "sitemap_glsvp.xml").write_text("\n".join(lines), encoding="utf-8")
    print(f"OK : sitemap_glsvp.xml généré ({len(html_files) * 2} URLs).")


def main() -> None:
    data = json.loads((ROOT / "langue.json").read_text(encoding="utf-8"))
    fr_texts = data.get("fr", {})
    en_texts = data.get("en", {})

    html_files = sorted(
        path for path in ROOT.rglob("*.html")
        if path.name not in EXCLUDED_FILES and "en" not in path.relative_to(ROOT).parts
    )

    for html_path in html_files:
        sync_file(html_path, fr_texts)
        rel_posix = html_path.relative_to(ROOT).as_posix()
        html_path.write_text(inject_hreflang(html_path.read_text(encoding="utf-8"), rel_posix), encoding="utf-8")
        sync_english_file(html_path, en_texts)

    generate_sitemap(html_files) 

    print(f"\nTerminé : {len(html_files)} pages FR et {len(html_files)} pages EN synchronisées.")


if __name__ == "__main__":
    main()
