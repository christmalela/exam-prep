const UI_TEXT = {
  fr: {
    heroTitle: "Partiel demain ? On sauve ta note en 30 secondes.",
    heroSubtitle: "Entre juste ta matière (et tes notes si tu en as) : l'IA te prépare l'essentiel, un quiz infini, des exos corrigés et un podcast à écouter.",
    subjectLabel: "Matière & Niveau",
    subjectPlaceholder: "Ex : Algèbre linéaire (Matrices), Droit administratif, Programmation C++...",
    notesLabel: "Notes de cours / Chapitre précis (optionnel)",
    notesPlaceholder: "Colle ici un extrait de cours, un plan ou des mots-clés du prof...",
    generateBtn: "🚀 Générer mon kit de survie",
    loaderText: "Ton pote intello compile les meilleurs exos et prépare ton podcast...",
    tabSummary: "🔥 L'Essentiel (24h)",
    tabQuiz: "🎯 Quiz Infini",
    tabExercises: "🧠 Exos Type Exam",
    tabPodcast: "🎧 Podcast Audio",
    moreQuizBtn: "+ Nouvelles questions",
    playBtn: "▶️ Écouter",
    stopBtn: "⏹️ Stop",
    showSolution: "Voir la correction détaillée étape par étape",
    langName: "français",
    speechLang: "fr-FR"
  },
  en: {
    heroTitle: "Exam tomorrow? Let's save your grade in 30 seconds.",
    heroSubtitle: "Just enter your subject (and optional notes): AI builds a crash summary, endless quiz, solved exam problems, and an audio podcast.",
    subjectLabel: "Subject & Level",
    subjectPlaceholder: "E.g. Linear Algebra (Matrices), Administrative Law, C++ Programming...",
    notesLabel: "Lecture notes / Specific chapter (optional)",
    notesPlaceholder: "Paste a course excerpt, syllabus, or professor keywords here...",
    generateBtn: "🚀 Generate my survival kit",
    loaderText: "Your genius study buddy is compiling exam problems and recording your podcast...",
    tabSummary: "🔥 Crash Summary",
    tabQuiz: "🎯 Endless Quiz",
    tabExercises: "🧠 Exam Exercises",
    tabPodcast: "🎧 Audio Podcast",
    moreQuizBtn: "+ More questions",
    playBtn: "▶️ Listen",
    stopBtn: "⏹️ Stop",
    showSolution: "Show step-by-step solution",
    langName: "English",
    speechLang: "en-US"
  },
  pl: {
    heroTitle: "Egzamin jutro? Uratujmy Twoją ocenę w 30 sekund.",
    heroSubtitle: "Wpisz tylko przedmiot (i opcjonalnie notatki): AI przygotuje pigułkę wiedzy, nieskończony quiz, zadania egzaminacyjne i podcast.",
    subjectLabel: "Przedmiot i poziom",
    subjectPlaceholder: "Np. Algebra liniowa (Macierze), Prawo administracyjne, Programowanie C++...",
    notesLabel: "Notatki z wykładu / konkretny dział (opcjonalnie)",
    notesPlaceholder: "Wklej fragment notatek, sylabus lub słowa kluczowe od wykładowcy...",
    generateBtn: "🚀 Wygeneruj zestaw ratunkowy",
    loaderText: "Twój genialny kumpel zbiera najlepsze zadania i nagrywa podcast...",
    tabSummary: "🔥 Pigułka (24h)",
    tabQuiz: "🎯 Nieskończony Quiz",
    tabExercises: "🧠 Zadania Egzaminacyjne",
    tabPodcast: "🎧 Podcast Audio",
    moreQuizBtn: "+ Więcej pytań",
    playBtn: "▶️ Słuchaj",
    stopBtn: "⏹️ Stop",
    showSolution: "Pokaż rozwiązanie krok po kroku",
    langName: "polski",
    speechLang: "pl-PL"
  }
};

let currentLang = "fr";
let score = 0;
let answeredCount = 0;
let currentData = null;

const langSelect = document.getElementById("language-select");
const toggleApiBtn = document.getElementById("toggle-api-btn");
const apiPanel = document.getElementById("api-panel");
const apiKeyInput = document.getElementById("api-key-input");
const saveApiBtn = document.getElementById("save-api-btn");
const apiStatus = document.getElementById("api-status");
const generateBtn = document.getElementById("generate-btn");
const moreQuizBtn = document.getElementById("more-quiz-btn");
const loader = document.getElementById("loader");
const resultsSection = document.getElementById("results-section");

apiKeyInput.value = localStorage.getItem("study_api_key") || "";

toggleApiBtn.addEventListener("click", () => {
  apiPanel.classList.toggle("hidden");
});

saveApiBtn.addEventListener("click", () => {
  localStorage.setItem("study_api_key", apiKeyInput.value.trim());
  apiStatus.textContent = "✅ Clé API sauvegardée !";
  setTimeout(() => apiPanel.classList.add("hidden"), 900);
});

langSelect.addEventListener("change", (e) => {
  currentLang = e.target.value;
  const t = UI_TEXT[currentLang];
  document.getElementById("hero-title").textContent = t.heroTitle;
  document.getElementById("hero-subtitle").textContent = t.heroSubtitle;
  document.getElementById("subject-label").textContent = t.subjectLabel;
  document.getElementById("subject-input").placeholder = t.subjectPlaceholder;
  document.getElementById("notes-label").textContent = t.notesLabel;
  document.getElementById("notes-input").placeholder = t.notesPlaceholder;
  document.getElementById("generate-btn").textContent = t.generateBtn;
  document.getElementById("loader-text").textContent = t.loaderText;
  document.getElementById("tab-summary").textContent = t.tabSummary;
  document.getElementById("tab-quiz").textContent = t.tabQuiz;
  document.getElementById("tab-exercises").textContent = t.tabExercises;
  document.getElementById("tab-podcast").textContent = t.tabPodcast;
  document.getElementById("more-quiz-btn").textContent = t.moreQuizBtn;
  document.getElementById("play-podcast-btn").textContent = t.playBtn;
  document.getElementById("stop-podcast-btn").textContent = t.stopBtn;
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    btn.classList.add("active");
    document.getElementById(`panel-${btn.dataset.tab}`).classList.remove("hidden");
  });
});

async function fetchStudyKit(subject, notes, onlyMoreQuiz = false) {
  const apiKey = (localStorage.getItem("study_api_key") || "").trim();
  const langName = UI_TEXT[currentLang].langName;

  if (!apiKey) {
    return getDemoData(subject || "Algèbre linéaire — Matrices inverses");
  }

  const prompt = onlyMoreQuiz
    ? `Tu es un tuteur étudiant brillant, drôle et ultra-pédagogue. Génère 5 NOUVELLES questions QCM variées (niveau examen universitaire) sur la matière : "${subject}". Notes : "${notes}". Langue obligatoire : ${langName}.
Réponds UNIQUEMENT en JSON valide avec cette structure exacte :
{
  "quiz": [
    { "question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "..." }
  ]
}`
    : `Tu es un tuteur étudiant surdoué, fun, rassurant et ultra-clair (style "pote intello qui t'explique la veille de l'examen sans jargon ennuyeux").
Matière : "${subject}".
Notes supplémentaires : "${notes}".
Langue obligatoire de toute la réponse : ${langName}.

Génère un kit complet de révision en JSON valide UNIQUEMENT (sans texte avant ni après, sans balises markdown) avec cette structure exacte :
{
  "summary": {
    "vibeIntro": "Une phrase d'accroche fun et déstressante sur le sujet",
    "coreConcepts": [
      { "title": "Concept clé 1", "explanation": "Explication simple avec une analogie concrète" },
      { "title": "Concept clé 2", "explanation": "..." },
      { "title": "Concept clé 3", "explanation": "..." }
    ],
    "examTraps": ["Piège classique 1 à éviter le jour J", "Piège classique 2"]
  },
  "quiz": [
    { "question": "Question type examen 1", "options": ["Choix 1", "Choix 2", "Choix 3", "Choix 4"], "correctIndex": 0, "explanation": "Pourquoi c'est la bonne réponse" },
    { "question": "Question type examen 2", "options": ["Choix 1", "Choix 2", "Choix 3", "Choix 4"], "correctIndex": 1, "explanation": "..." },
    { "question": "Question type examen 3", "options": ["Choix 1", "Choix 2", "Choix 3", "Choix 4"], "correctIndex": 2, "explanation": "..." },
    { "question": "Question type examen 4", "options": ["Choix 1", "Choix 2", "Choix 3", "Choix 4"], "correctIndex": 0, "explanation": "..." },
    { "question": "Question type examen 5", "options": ["Choix 1", "Choix 2", "Choix 3", "Choix 4"], "correctIndex": 3, "explanation": "..." }
  ],
  "exercises": [
    { "title": "Exercice type annale 1", "statement": "Énoncé complet de l'exercice", "solution": "Correction détaillée étape par étape" },
    { "title": "Exercice type annale 2", "statement": "Énoncé complet de l'exercice", "solution": "Correction détaillée étape par étape" }
  ],
  "podcast": {
    "title": "Titre accrocheur de l'épisode",
    "script": "Script parlé fluide de 2 à 3 minutes, naturel et dynamique à écouter en marchant, sans symboles spéciaux."
  }
}`;

  // 1. Clé OpenRouter (sk-or-...)
  if (apiKey.startsWith("sk-or-")) {
    const freeModels = [
      "openrouter/free",
      "google/gemma-3-27b-it:free",
      "meta-llama/llama-3.2-3b-instruct:free"
    ];
    let lastErr = "Erreur OpenRouter";

    for (const model of freeModels) {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "system", content: "Tu réponds uniquement avec un objet JSON valide, sans balises markdown." },
            { role: "user", content: prompt }
          ],
          temperature: 0.7
        })
      });

      if (response.ok) {
        const raw = await response.json();
        let text = raw.choices[0].message.content.trim();
        text = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        return JSON.parse(text);
      }

      const errData = await response.json().catch(() => ({}));
      lastErr = errData.error?.message || `Erreur OpenRouter (${response.status})`;
      if (response.status === 429 || response.status === 503 || response.status === 404) continue;
      throw new Error(lastErr);
    }
    throw new Error(lastErr);
  }

  // 2. Clé Groq (gsk_...)
  if (apiKey.startsWith("gsk_")) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "Tu réponds uniquement avec un objet JSON valide." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Erreur Groq (${response.status})`);
    }

    const raw = await response.json();
    return JSON.parse(raw.choices[0].message.content);
  }

  // 3. Clé Google Gemini (AIza...)
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    }
  );

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Erreur Gemini (${response.status})`);
  }

  const raw = await response.json();
  return JSON.parse(raw.candidates[0].content.parts[0].text);
}

generateBtn.addEventListener("click", async () => {
  const subject = document.getElementById("subject-input").value.trim();
  const notes = document.getElementById("notes-input").value.trim();

  if (!subject) {
    alert("Entre au moins le nom d'une matière !");
    return;
  }

  window.speechSynthesis.cancel();
  loader.classList.remove("hidden");
  resultsSection.classList.add("hidden");

  try {
    currentData = await fetchStudyKit(subject, notes, false);
    score = 0;
    answeredCount = 0;
    renderAll(currentData);
    resultsSection.classList.remove("hidden");
  } catch (err) {
    alert(err.message);
  } finally {
    loader.classList.add("hidden");
  }
});

moreQuizBtn.addEventListener("click", async () => {
  const subject = document.getElementById("subject-input").value.trim() || "Matière";
  const notes = document.getElementById("notes-input").value.trim();
  moreQuizBtn.disabled = true;
  moreQuizBtn.textContent = "⏳ Chargement...";

  try {
    const extra = await fetchStudyKit(subject, notes, true);
    renderQuizQuestions(extra.quiz, true);
  } catch (err) {
    alert(err.message);
  } finally {
    moreQuizBtn.disabled = false;
    moreQuizBtn.textContent = UI_TEXT[currentLang].moreQuizBtn;
  }
});

function renderAll(data) {
  const summaryPanel = document.getElementById("panel-summary");
  summaryPanel.innerHTML = `
    <div class="section-block">
      <p><strong>💡 Le topo rapide :</strong> ${data.summary.vibeIntro}</p>
    </div>
    ${data.summary.coreConcepts
      .map(
        (c) => `
      <div class="section-block">
        <h3>📌 ${c.title}</h3>
        <p>${c.explanation}</p>
      </div>`
      )
      .join("")}
    <div class="trap-box">
      <strong>⚠️ Les pièges classiques le jour de l'examen :</strong>
      <ul style="margin-left: 18px; margin-top: 6px;">
        ${data.summary.examTraps.map((trap) => `<li>${trap}</li>`).join("")}
      </ul>
    </div>
  `;

  renderQuizQuestions(data.quiz, false);

  const exoPanel = document.getElementById("panel-exercises");
  exoPanel.innerHTML = data.exercises
    .map(
      (ex, i) => `
    <details class="exo-card" ${i === 0 ? "open" : ""}>
      <div style="margin-bottom: 8px;"><strong>${ex.title} :</strong> ${ex.statement}</div>
      <summary>${UI_TEXT[currentLang].showSolution}</summary>
      <div class="exo-solution">${ex.solution}</div>
    </details>`
    )
    .join("");

  document.getElementById("podcast-title").textContent = data.podcast.title;
  document.getElementById("podcast-script").textContent = data.podcast.script;
}

function renderQuizQuestions(questions, append = false) {
  const container = document.getElementById("quiz-container");
  if (!append) container.innerHTML = "";
  updateScoreBadge();

  questions.forEach((q) => {
    const card = document.createElement("div");
    card.className = "quiz-item";

    const qTitle = document.createElement("div");
    qTitle.className = "quiz-question";
    qTitle.textContent = q.question;
    card.appendChild(qTitle);

    const optionsDiv = document.createElement("div");
    optionsDiv.className = "quiz-options";

    const expDiv = document.createElement("div");
    expDiv.className = "explanation hidden";
    expDiv.textContent = `💡 ${q.explanation}`;

    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.textContent = opt;

      btn.addEventListener("click", () => {
        const allBtns = optionsDiv.querySelectorAll("button");
        allBtns.forEach((b) => (b.disabled = true));
        answeredCount++;

        if (idx === q.correctIndex) {
          btn.classList.add("correct");
          score++;
        } else {
          btn.classList.add("wrong");
          allBtns[q.correctIndex].classList.add("correct");
        }
        expDiv.classList.remove("hidden");
        updateScoreBadge();
      });

      optionsDiv.appendChild(btn);
    });

    card.appendChild(optionsDiv);
    card.appendChild(expDiv);
    container.appendChild(card);
  });
}

function updateScoreBadge() {
  document.getElementById("quiz-score").textContent = `Score : ${score} / ${answeredCount}`;
}

document.getElementById("play-podcast-btn").addEventListener("click", () => {
  const text = document.getElementById("podcast-script").textContent;
  if (!text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = UI_TEXT[currentLang].speechLang;
  utterance.rate = 1.03;
  window.speechSynthesis.speak(utterance);
});

document.getElementById("stop-podcast-btn").addEventListener("click", () => {
  window.speechSynthesis.cancel();
});

function getDemoData(subject) {
  return {
    summary: {
      vibeIntro: `Mode démo activé pour "${subject}" ! Colle ta clé gratuite OpenRouter (sk-or-...) en haut à droite pour générer instantanément sur n'importe quel sujet.`,
      coreConcepts: [
        {
          title: "1. Pourquoi on utilise la matrice inverse A⁻¹ ?",
          explanation: "En algèbre matricielle, la division n'existe pas. Pour résoudre X·A = B, on multiplie à droite par A⁻¹ afin d'annuler A et d'isoler X = B·A⁻¹."
        },
        {
          title: "2. La règle d'or de l'ordre",
          explanation: "A·B ≠ B·A. Si la matrice connue A est à droite de X, tu dois obligatoirement poser A⁻¹ à droite de B."
        }
      ],
      examTraps: [
        "Oublier de transposer la matrice des cofacteurs avant de diviser par le déterminant.",
        "Se tromper dans l'alternance des signes (+ - + / - + -) lors du calcul des cofacteurs."
      ]
    },
    quiz: [
      {
        question: "Si X · A = B (avec A inversible), quelle est la formule correcte pour trouver X ?",
        options: ["X = A⁻¹ · B", "X = B · A⁻¹", "X = B / A", "X = A · B⁻¹"],
        correctIndex: 1,
        explanation: "A est à droite de X, donc on multiplie des deux côtés par la droite par A⁻¹ : X = B · A⁻¹."
      },
      {
        question: "À quelle condition une matrice carrée A possède-t-elle une inverse ?",
        options: ["det(A) = 0", "det(A) ≠ 0", "A est symétrique", "A contient uniquement des nombres positifs"],
        correctIndex: 1,
        explanation: "On divise par det(A) dans la formule de l'inverse : si det(A) = 0, l'inverse n'existe pas."
      }
    ],
    exercises: [
      {
        title: "Exercice Classique d'Examen",
        statement: "Résoudre X · A = B sachant que det(A) = 3.",
        solution: "Étape 1 : Vérifier det(A) ≠ 0.\nÉtape 2 : Calculer la comatrice, la transposer et diviser par 3 pour obtenir A⁻¹.\nÉtape 3 : Calculer le produit ligne par colonne B · A⁻¹."
      }
    ],
    podcast: {
      title: `Révision Express : ${subject}`,
      script: `Bienvenue dans ton épisode express avant l'examen ! Aujourd'hui on débloque ensemble ${subject}. Retiens une règle simple : avec les matrices, on ne divise jamais, on multiplie par l'inverse. Et surtout, regarde toujours de quel côté se trouve la matrice connue. Si elle est à droite, tu multiplies à droite. Respire un grand coup, tu maîtrises déjà l'essentiel !`
    }
  };
}