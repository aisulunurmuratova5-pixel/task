const test = JSON.parse(localStorage.getItem("generated_test"));
const form = document.getElementById("test-form");

if (!test) {
    form.innerHTML = "<p>Тест не найден. Вернитесь назад и выберите задания.</p>";
}

test.forEach((q, i) => {
    let block = document.createElement("div");
    block.className = "question-block";

    let html = `
        <h3>${i + 1}. ${q.question}</h3>
    `;

    // Тип 1: выбор ответа
    if (q.type === "choice") {
        q.options.forEach((opt, idx) => {
            html += `
                <label class="option-line">
                    <input type="radio" name="q${i}" value="${idx}">
                    ${opt}
                </label><br>
            `;
        });
    }

    // Тип 2: открытый ответ
    if (q.type === "open") {
        html += `
            <input type="text" name="q${i}" class="open-input" placeholder="Введите ответ">
        `;
    }

    block.innerHTML = html;
    form.appendChild(block);
});

// КНОПКА ЗАВЕРШЕНИЯ
document.getElementById("btn-finish").onclick = () => {
    let score = 0;
    let userAnswers = [];

    test.forEach((q, i) => {
        let value = null;

        // выбор ответа
        if (q.type === "choice") {
            const selected = form.querySelector(`input[name="q${i}"]:checked`);
            if (selected) value = Number(selected.value);

            if (value !== null && value === q.correct) score++;
        }

        // открытый ответ
        if (q.type === "open") {
            const input = form.querySelector(`input[name="q${i}"]`);
            if (input) value = input.value.trim().toLowerCase();

            // сравниваем с массивом правильных вариантов
            if (q.correct && Array.isArray(q.correct)) {
                const correctSet = q.correct.map(t => t.toLowerCase());
                if (correctSet.includes(value)) {
                    score++;
                }
            }
        }

        userAnswers.push(value);
    });

    localStorage.setItem("results", JSON.stringify({
        score,
        total: test.length,
        answers: userAnswers
    }));

    window.location = "results.html";
};
