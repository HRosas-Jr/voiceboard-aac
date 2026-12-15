# VoiceBoard AAC

**Live Site:** https://miasaac.com  
**Author:** Heriberto Rosas  
**Course:** CIT 384 — Final Project

## Overview
VoiceBoard AAC is a free, web-based Augmentative and Alternative Communication (AAC) board designed to work on any phone, tablet, or laptop. Users tap color-coded word tiles to speak words aloud immediately or build full sentences, filter words in real time, and save custom buttons to a live MySQL database.

## Features
- **Instant Text-to-Speech:** Uses the browser's built-in Web Speech API (`window.speechSynthesis` / `SpeechSynthesisUtterance`) with an adjustable speech speed slider and mobile speech normalization.
- **Sentence Builder:** Tap tiles to assemble a sentence at the top, undo the last word, clear, or speak the full sentence aloud.
- **Fitzgerald Key Color-Coding:** Large, touch-friendly tiles organized by category (`People`, `Core`, `Needs`, `Food`, `Feelings`) for fast visual scanning.
- **Live Search & Category Filtering:** Filter tiles in real time without reloading the page.
- **Custom Word Persistence:** Add and manage custom buttons stored in MySQL (`utf8mb4` for full emoji support) via a PHP JSON API.
- **Responsive Design & Custom Branding:** Mobile-friendly CSS grid layout with a custom SVG favicon (`favicon.svg`) and HTTPS/SSL enabled.

## Tech Stack
- **Front End:** HTML5, CSS3, JavaScript (Web Speech API, Fetch API)
- **Back End:** PHP (`api.php`, `db.php`) using PDO prepared statements
- **Database:** MySQL (`buttons` table with `utf8mb4` encoding)
- **Hosting:** Namecheap Stellar cPanel with Active SSL & Forced HTTPS

## Project Files
- `index.html` — Main application layout, sentence bar, search/category controls, and Add Word modal
- `style.css` — Responsive grid layout, Fitzgerald Key color styles, and mobile touch optimizations
- `app.js` — Board rendering, search/category filtering, Web Speech API integration, and API calls
- `api.php` — Server-side PHP API (`GET` / `POST` / `DELETE`) using PDO prepared statements
- `db.php` — MySQL PDO connection configuration (local XAMPP defaults; live credentials excluded)
- `favicon.svg` — Custom SVG speech-bubble favicon

## Local Setup (XAMPP)
1. Copy the project folder into `htdocs` (e.g., `C:\xampp\htdocs\aac-board`).
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Open phpMyAdmin, create a database named `aac_board`, and create/import the `buttons` table (`utf8mb4_unicode_ci`).
4. Verify `db.php` matches your local MySQL credentials (default: user `root`, empty password).
5. Open `http://localhost/aac-board` in your browser.
