function filterQuestions() {
    const theme = document.getElementById("filter-theme").value;
    const level = document.getElementById("filter-level").value;
    const type = document.getElementById("filter-type").value;
    const search = document.getElementById("filter-search").value.toLowerCase();

    return QUESTIONS.filter(q =>
        (theme ? q.theme === theme : true) &&
        (level ? q.level === level : true) &&
        (type ? q.type === type : true) &&
        (search ? q.question.toLowerCase().includes(search) : true)
    );
}
