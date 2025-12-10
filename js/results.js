const r = JSON.parse(localStorage.getItem("results"));
const test = JSON.parse(localStorage.getItem("generated_test"));
const box = document.getElementById("results");

if (!r || !test) {
    box.innerHTML = "<p>Результат не найден. Пройдите тест заново.</p>";
}

let html = `
    <h2>Результаты теста</h2>
    <p><b>Правильных ответов:</b> ${r.score} из ${r.total}</p>
    <p><b>Процент:</b> ${Math.round(r.score / r.total * 100)}%</p>
    <hr>
    <h3>Подробно по вопросам:</h3>
`;

// вывод ошибок и правильных ответов
test.forEach((q, i) => {
    const correctAnswer =
        q.type === "choice" ? q.options[q.correct] :
        q.type === "open" ? (q.correct.join(", ")) : "—";

    const userAnswer =
        q.type === "choice" ? (q.options[r.answers[i]] || "—") :
        q.type === "open" ? r.answers[i] : "—";

    html += `
        <div class="question-card">
            <div class="question-meta">
                <span>№${q.id}</span>
                <span class="badge badge-theme">${q.theme}</span>
                <span class="badge badge-level-${q.level === "Лёгкий" ? "easy" : q.level === "Средний" ? "medium" : "hard"}">
                    ${q.level}
                </span>
            </div>

            <div class="question-text">
                ${i + 1}. ${q.question}
            </div>

            <p><b>Ваш ответ:</b> ${userAnswer}</p>
            <p><b>Правильный ответ:</b> ${correctAnswer}</p>
        </div>
    `;
});

// вставляем в страницу
box.innerHTML = html;
