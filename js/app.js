// ===============================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ===============================

// Уникальные значения для селектов
function uniqueValues(field) {
    const set = new Set();
    QUESTIONS.forEach(q => {
        if (q[field]) set.add(q[field]);
    });
    return Array.from(set);
}

// Класс бейджа уровня
function levelBadge(level) {
    return level === "Лёгкий" ? "easy"
         : level === "Средний" ? "medium"
         : "hard";
}

// "вес" уровня для сортировки
function levelWeight(level) {
    if (level === "Лёгкий") return 1;
    if (level === "Средний") return 2;
    if (level === "Высокий") return 3;
    return 0;
}

// сравнение массивов (для multi)
function arraysEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    if (a.length !== b.length) return false;
    const sa = [...a].sort();
    const sb = [...b].sort();
    return sa.every((v, i) => v === sb[i]);
}

// ===============================
// ФИЛЬТРЫ
// ===============================

function initFilters() {
    const sectionSel = document.getElementById("filter-section");
    const themeSel = document.getElementById("filter-theme");
    const sourceSel = document.getElementById("filter-source");

    // Заполняем разделы
    uniqueValues("section").forEach(val => {
        sectionSel.innerHTML += `<option value="${val}">${val}</option>`;
    });

    // Заполняем темы (пока все)
    updateThemes();

    // Заполняем источники
    uniqueValues("source").forEach(val => {
        sourceSel.innerHTML += `<option value="${val}">${val}</option>`;
    });

    // Если раздел меняется → обновляем темы
    sectionSel.addEventListener("change", updateThemes);
}
 function updateThemes() {
    const section = document.getElementById("filter-section").value;
    const themeSel = document.getElementById("filter-theme");

    themeSel.innerHTML = `<option value="">Все темы</option>`;

    QUESTIONS.forEach(q => {
        if (!section || q.section === section) {
            if (![...themeSel.options].some(o => o.value === q.theme)) {
                themeSel.innerHTML += `<option value="${q.theme}">${q.theme}</option>`;
            }
        }
    });

    renderQuestions(); // обновляем список вопросов
}


// ===============================
// ФИЛЬТРАЦИЯ ВОПРОСОВ
// ===============================

function filterQuestions() {
    const section  = document.getElementById("filter-section").value;
    const theme    = document.getElementById("filter-theme").value;
    const level    = document.getElementById("filter-level").value;
    const source   = document.getElementById("filter-source").value;
    const search   = document.getElementById("filter-search").value.trim().toLowerCase();
    const sortBy   = document.getElementById("sort-order").value;

    let items = QUESTIONS.filter(q =>
        (!section || q.section === section) &&
        (!theme   || q.theme   === theme)   &&
        (!level   || q.level   === level)   &&
        (!source  || q.source  === source)  &&
        (!search  || q.question.toLowerCase().includes(search))
    );

    // сортировка
    if (sortBy === "easy") {
        items.sort((a, b) => levelWeight(a.level) - levelWeight(b.level));
    } else if (sortBy === "hard") {
        items.sort((a, b) => levelWeight(b.level) - levelWeight(a.level));
    } else if (sortBy === "new") {
        items.sort((a, b) => b.id - a.id);
    } else {
        items.sort((a, b) => a.id - b.id);
    }

    return items;
}

// ===============================
// ОТРИСОВКА ВОПРОСОВ
// ===============================

function renderQuestions() {
    const list  = document.getElementById("questions-list");
    const items = filterQuestions();

    list.innerHTML = "";
    document.getElementById("tasks-count").textContent =
        `Всего: ${items.length} заданий`;

    items.forEach(q => {
        const card = document.createElement("div");
        card.className = "question-card";

        // -------- МЕТА --------
        const meta = `
            <div class="question-meta">
                <span>№${q.id}</span>
                <span class="badge badge-theme">${q.theme}</span>
                <span class="badge badge-level-${levelBadge(q.level)}">${q.level}</span>
                ${q.source ? `<span class="badge badge-source">${q.source}</span>` : ""}
            </div>
        `;

        let content = "";

        // -------- ТЕКСТ ВОПРОСА --------
        content += `<div class="question-text">${q.question}</div>`;

        // -------- ТАБЛИЦА (если есть) --------
        if (Array.isArray(q.table)) {
            let tableHtml = `<table class="q-table">`;
            q.table.forEach((row, i) => {
                tableHtml += "<tr>";
                row.forEach(cell => {
                    tableHtml += i === 0
                        ? `<th>${cell}</th>`
                        : `<td>${cell}</td>`;
                });
                tableHtml += "</tr>";
            });
            tableHtml += "</table>";
            content += tableHtml;
        }

        // -------- КАРТИНКА (если есть) --------
        if (q.image) {
            content += `
                <div class="q-image-wrap">
                    <img src="${q.image}" class="q-image" alt="изображение к заданию">
                </div>
            `;
        }

        // -------- ПОЛЯ ОТВЕТА ПО ТИПУ --------

        // 1) ОДИН ВАРИАНТ (choice / image-choice / table-choice)
        if (q.type === "choice" || q.type === "image-choice" || q.type === "table-choice") {
            if (Array.isArray(q.options)) {
                q.options.forEach((opt, idx) => {
                    content += `
                        <label class="option-line">
                            <input type="radio" name="q${q.id}" value="${idx}">
                            <span>${opt}</span>
                        </label>
                    `;
                });
            }
        }

        // 2) НЕСКОЛЬКО ВАРИАНТОВ (multi)
        if (q.type === "multi") {
            if (Array.isArray(q.options)) {
                q.options.forEach((opt, idx) => {
                    content += `
                        <label class="option-line">
                            <input type="checkbox" name="q${q.id}" value="${idx}">
                            <span>${opt}</span>
                        </label>
                    `;
                });
            }
        }

        // 3) ОТКРЫТЫЙ ТЕКСТ (open)
        if (q.type === "open") {
            content += `
                <input type="text" class="answer-input" id="input-${q.id}" placeholder="Введите ответ">
            `;
        }

        // 4) ЧИСЛО (number)
        if (q.type === "number") {
            content += `
                <input type="number" class="answer-input" id="input-${q.id}" placeholder="Введите число">
            `;
        }

        // 5) СОПОСТАВЛЕНИЕ (match) — стиль: слева текст, справа select
        if (q.type === "match" && Array.isArray(q.pairs)) {
            const rights = q.pairs.map(p => p.right);
            const shuffled = [...rights].sort(() => Math.random() - 0.5);

            q.pairs.forEach((pair, idx) => {
                content += `
                    <div class="match-row">
                        <span class="match-left">${pair.left}</span>
                        <select id="match-${q.id}-${idx}" class="match-select">
                            <option value="">Выберите...</option>
                            ${shuffled.map(r => `<option value="${r}">${r}</option>`).join("")}
                        </select>
                    </div>
                `;
            });
        }

        // -------- КНОПКИ + РЕЗУЛЬТАТ + РЕШЕНИЕ --------
        content += `
            <div class="question-check">
                <button class="btn-ghost" onclick="checkAnswer(${q.id})">Проверить</button>
                <button class="btn-solution" onclick="toggleSolution(${q.id})">👁 Решение</button>
            </div>

            <div id="result-${q.id}"></div>

            <div id="solution-${q.id}" class="solution-box" style="display:none;">
                <b>Решение:</b><br>
                ${q.solution ? q.solution : "Решение пока не добавлено."}
            </div>
        `;

        card.innerHTML = meta + content;
        list.appendChild(card);
    });
}

// ===============================
// ПОКАЗ / СКРЫТИЕ РЕШЕНИЯ
// ===============================

function toggleSolution(id) {
    const box = document.getElementById(`solution-${id}`);
    if (!box) return;
    box.style.display = box.style.display === "none" ? "block" : "none";
}

// ===============================
// ПРОВЕРКА ОТВЕТА
// ===============================

function checkAnswer(id) {
    const q = QUESTIONS.find(x => x.id === id);
    const resultBox = document.getElementById(`result-${id}`);
    if (!q || !resultBox) return;

    let isCorrect = false;
    let correctText = "—";

    // ------- 1) ОДИН ВАРИАНТ -------
    if (q.type === "choice" || q.type === "image-choice" || q.type === "table-choice") {
        const selected = document.querySelector(`input[name="q${id}"]:checked`);
        if (!selected) {
            resultBox.innerHTML = `<div class="answer-feedback answer-wrong">Выберите вариант ответа</div>`;
            return;
        }
        const selIdx = Number(selected.value);
        isCorrect = selIdx === q.correct;
        correctText = Array.isArray(q.options) ? q.options[q.correct] : "—";
    }

    // ------- 2) МНОЖЕСТВЕННЫЙ ВЫБОР -------
    if (q.type === "multi") {
        const selected = Array.from(document.querySelectorAll(`input[name="q${id}"]:checked`));
        if (selected.length === 0) {
            resultBox.innerHTML = `<div class="answer-feedback answer-wrong">Выберите хотя бы один вариант</div>`;
            return;
        }
        const selIdxs = selected.map(el => Number(el.value));
        isCorrect = arraysEqual(selIdxs, q.correct || []);
        if (Array.isArray(q.options) && Array.isArray(q.correct)) {
            correctText = q.correct.map(i => q.options[i]).join(", ");
        }
    }

    // ------- 3) ОТКРЫТЫЙ ТЕКСТ -------
    if (q.type === "open") {
        const input = document.getElementById(`input-${id}`);
        const user = (input.value || "").trim().toLowerCase();

        if (!user) {
            resultBox.innerHTML = `<div class="answer-feedback answer-wrong">Введите ответ</div>`;
            return;
        }

        if (!q.correct || q.correct.length === 0) {
            // если правильные варианты не заданы — просто принимаем любой ответ
            isCorrect = true;
            correctText = "Ответ сохранён (правильный ответ не задан в банке)";
        } else {
            const correctArr = q.correct.map(v => v.toLowerCase());
            isCorrect = correctArr.includes(user);
            correctText = q.correct.join(", ");
        }
    }

    // ------- 4) ЧИСЛО -------
    if (q.type === "number") {
        const input = document.getElementById(`input-${id}`);
        const val = input.value;
        if (val === "") {
            resultBox.innerHTML = `<div class="answer-feedback answer-wrong">Введите число</div>`;
            return;
        }
        const num = Number(val);
        const corr = Number(q.correct);
        isCorrect = (num === corr);
        correctText = String(q.correct);
    }

    // ------- 5) MATCH (СОПОСТАВЛЕНИЕ) -------
    if (q.type === "match" && Array.isArray(q.pairs)) {
        let allOk = true;
        q.pairs.forEach((pair, idx) => {
            const sel = document.getElementById(`match-${q.id}-${idx}`);
            if (!sel || sel.value !== pair.right) {
                allOk = false;
            }
        });
        isCorrect = allOk;
        correctText = q.pairs.map(p => `${p.left} → ${p.right}`).join("; ");
    }

    // ------- ВЫВОД РЕЗУЛЬТАТА -------
    if (isCorrect) {
        resultBox.innerHTML = `<div class="answer-feedback answer-correct">✔ Правильно!</div>`;
    } else {
        resultBox.innerHTML = `
            <div class="answer-feedback answer-wrong">
                ✖ Неправильно<br>
                <b>Правильный ответ:</b> ${correctText}
            </div>
        `;
    }
}




let questionCounter = 0;

function toggleVariantModal() {
  const modal = document.getElementById("variant-modal");
  modal.style.display = modal.style.display === "none" ? "block" : "none";
}

function addCustomQuestion() {
  questionCounter++;
  const container = document.getElementById("custom-questions-list");

  const html = `
    <div class="custom-q-block">
      <h4>Вопрос ${questionCounter}</h4>
      <input type="text" placeholder="Текст вопроса" class="cq-question"><br>
      <input type="text" placeholder="Вариант 1" class="cq-option">
      <input type="text" placeholder="Вариант 2" class="cq-option">
      <input type="text" placeholder="Вариант 3" class="cq-option">
      <input type="text" placeholder="Правильный ответ" class="cq-answer"><hr>
    </div>
  `;

  container.insertAdjacentHTML("beforeend", html);
}

function exportCustomVariant() {
  const blocks = document.querySelectorAll('.custom-q-block');
  const questions = [];

  blocks.forEach(block => {
    const questionText = block.querySelector('.cq-question').value;
    const options = Array.from(block.querySelectorAll('.cq-option')).map(i => i.value);
    const answer = block.querySelector('.cq-answer').value;

    questions.push({
      question: questionText,
      options: options,
      correct: answer
    });
  });

  console.log("Созданный вариант:", questions);
  alert("Вариант сохранён (выведен в консоль)");
}

// ===============================
// ИНИЦИАЛИЗАЦИЯ
// ===============================

window.addEventListener("DOMContentLoaded", () => {
    initFilters();
    renderQuestions();

    document.getElementById("filter-section").onchange = renderQuestions;
    document.getElementById("filter-theme").onchange   = renderQuestions;
    document.getElementById("filter-level").onchange   = renderQuestions;
    document.getElementById("filter-source").onchange  = renderQuestions;
    document.getElementById("filter-search").oninput   = renderQuestions;
    document.getElementById("sort-order").onchange     = renderQuestions;
    document.getElementById("btn-generate").addEventListener("click", toggleVariantModal);

});
