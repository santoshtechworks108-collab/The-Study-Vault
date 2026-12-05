(function () {
    "use strict";

    const QUIZ_SET_SIZE = 10;

    const elements = {
        classSelect: document.getElementById("class-select"),
        subjectSelect: document.getElementById("subject-select"),
        chapterSelect: document.getElementById("chapter-select"),
        chapterSubject: document.getElementById("chapter-subject"),
        chapterTitle: document.getElementById("selected-chapter"),
        chapterDescription: document.getElementById("chapter-description"),
        readiness: document.getElementById("chapter-readiness"),
        questionCount: document.getElementById("question-count"),
        notesStatus: document.getElementById("notes-status"),
        practiceStatus: document.getElementById("practice-status"),
        start: document.getElementById("start-session"),
        notesDownload: document.getElementById("download-notes"),
        notesFileType: document.getElementById("notes-file-type"),
        notesUnavailable: document.getElementById("notes-unavailable"),
        practiceDownload: document.getElementById("download-practice"),
        practiceFileType: document.getElementById("practice-file-type"),
        practiceUnavailable: document.getElementById("practice-unavailable"),
        help: document.getElementById("chapter-help"),
        error: document.getElementById("selection-error")
    };

    let registry = null;
    let chapterRequestId = 0;

    async function loadRegistry() {
        try {
            const response = await fetch("quizzes.json");
            if (!response.ok) throw new Error("Content registry returned HTTP " + response.status + ".");
            registry = await response.json();
            if (!Array.isArray(registry.classes) || registry.classes.length === 0) {
                throw new Error("The content registry does not contain any classes.");
            }
            fillSelect(elements.classSelect, registry.classes, "Choose a class");
            elements.classSelect.disabled = false;
            elements.classSelect.value = registry.classes[0].id;
            updateSubjects();
        } catch (error) {
            showError("We couldn’t load the study library. " + (error.message || "Try refreshing the page."));
            elements.start.disabled = true;
        }
    }

    function fillSelect(select, items, placeholder) {
        select.replaceChildren();
        const prompt = document.createElement("option");
        prompt.value = "";
        prompt.textContent = placeholder;
        select.appendChild(prompt);
        items.forEach(function (item) {
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = item.name || item.title;
            select.appendChild(option);
        });
    }

    function selectedClass() {
        return registry.classes.find(function (item) { return item.id === elements.classSelect.value; });
    }

    function selectedSubject() {
        const grade = selectedClass();
        return grade && grade.subjects.find(function (item) { return item.id === elements.subjectSelect.value; });
    }

    function selectedChapter() {
        const subject = selectedSubject();
        return subject && subject.chapters.find(function (item) { return item.id === elements.chapterSelect.value; });
    }

    function updateSubjects() {
        const grade = selectedClass();
        const subjects = grade ? grade.subjects : [];
        fillSelect(elements.subjectSelect, subjects, subjects.length ? "Choose a subject" : "No subjects added");
        elements.subjectSelect.disabled = subjects.length === 0;
        if (subjects.length) {
            elements.subjectSelect.value = subjects[0].id;
            updateChapters();
        } else {
            fillSelect(elements.chapterSelect, [], "No chapters added");
            elements.chapterSelect.disabled = true;
            renderChapter(null, null, null);
        }
    }

    function updateChapters() {
        const subject = selectedSubject();
        const chapters = subject ? subject.chapters : [];
        fillSelect(elements.chapterSelect, chapters, chapters.length ? "Choose a chapter" : "No chapters added");
        elements.chapterSelect.disabled = chapters.length === 0;
        if (chapters.length) {
            elements.chapterSelect.value = chapters[0].id;
            updateChapterDetails();
        } else {
            renderChapter(null, selectedClass(), subject);
        }
    }

    function updateChapterDetails() {
        const chapter = selectedChapter();
        const subject = selectedSubject();
        const grade = selectedClass();
        renderChapter(chapter, grade, subject);
    }

    function renderChapter(chapter, grade, subject) {
        const requestId = ++chapterRequestId;
        elements.error.hidden = true;
        if (!chapter) {
            elements.chapterSubject.textContent = subject ? grade.name + " · " + subject.name : "Choose a subject";
            elements.chapterTitle.textContent = subject ? "More chapters coming soon" : "Your chapter will appear here";
            elements.chapterDescription.textContent = subject
                ? "There are no chapters listed for " + subject.name + " in " + grade.name + " yet."
                : "Select a chapter to see its quiz, notes, and practice set.";
            elements.readiness.textContent = subject ? "COMING SOON" : "CHOOSE A CHAPTER";
            elements.readiness.className = subject ? "readiness-pill is-upcoming" : "readiness-pill";
            elements.questionCount.textContent = subject ? "No chapters available" : "— questions";
            elements.notesStatus.textContent = "No notes attached";
            elements.practiceStatus.textContent = "No practice set attached";
            elements.start.disabled = true;
            setResourceDownload(elements.notesDownload, elements.notesUnavailable, elements.notesFileType, null);
            setResourceDownload(elements.practiceDownload, elements.practiceUnavailable, elements.practiceFileType, null);
            elements.help.textContent = subject
                ? "Add a chapter to the registry to make it available here."
                : "Choose a chapter above to continue.";
            return;
        }

        elements.chapterSubject.textContent = grade.name + " · " + subject.name;
        elements.chapterTitle.textContent = chapter.title;
        elements.chapterDescription.textContent = chapter.description || "Choose how you’d like to study this chapter.";
        const quizAvailable = Boolean(chapter.quizFile);
        const notesAvailable = Boolean(chapter.notesFile);
        const practiceAvailable = Boolean(chapter.practiceFile);
        const availableResources = [];
        if (quizAvailable) availableResources.push("QUIZ");
        if (notesAvailable) availableResources.push("NOTES");
        if (practiceAvailable) availableResources.push("PRACTICE");
        elements.readiness.textContent = availableResources.length ? availableResources.join(" + ") : "COMING SOON";
        elements.readiness.className = "readiness-pill " +
            (quizAvailable ? "is-ready" : notesAvailable || practiceAvailable ? "is-notes" : "is-upcoming");
        elements.notesStatus.textContent = notesAvailable ? "Chapter notes available" : "Notes not attached yet";
        elements.practiceStatus.textContent = practiceAvailable ? "Practice set available" : "No practice set attached";
        setResourceDownload(elements.notesDownload, elements.notesUnavailable, elements.notesFileType, chapter.notesFile);
        setResourceDownload(elements.practiceDownload, elements.practiceUnavailable, elements.practiceFileType, chapter.practiceFile);
        elements.start.disabled = !quizAvailable;
        elements.questionCount.textContent = quizAvailable ? "Loading question count…" : "Quiz not available yet";
        elements.help.textContent = quizAvailable
            ? "Questions are grouped into sets of " + QUIZ_SET_SIZE + ". " +
                (subject.id === "science" ? "Science gets 70" : "Other subjects get 40") + " seconds per question."
            : notesAvailable && practiceAvailable ? "Chapter notes and a practice set are ready; the quiz will be added later."
                : notesAvailable ? "Chapter notes are ready to download; the quiz will be added later."
                    : practiceAvailable ? "The practice set is ready to download; the quiz will be added later."
                        : "This chapter is listed as an example and is not ready yet.";

        if (quizAvailable) {
            getQuestionCount(chapter.quizFile).then(function (count) {
                if (requestId !== chapterRequestId) return;
                const setCount = Math.ceil(count / QUIZ_SET_SIZE);
                elements.questionCount.textContent = count + (count === 1 ? " question" : " questions") +
                    " · " + setCount + (setCount === 1 ? " quiz set" : " quiz sets");
                elements.start.disabled = false;
            }).catch(function (error) {
                if (requestId !== chapterRequestId) return;
                elements.questionCount.textContent = "Question count unavailable";
                elements.start.disabled = true;
                showError("Unable to read this quiz file. " + (error.message || "Check its path and Markdown format."));
                elements.help.textContent = "The quiz could not be loaded. Please check the source file.";
            });
        }
    }

    function setResourceDownload(link, unavailable, fileType, path) {
        if (!path) {
            link.hidden = true;
            link.removeAttribute("href");
            fileType.textContent = "";
            unavailable.hidden = false;
            return;
        }
        const fileName = path.split("/").pop();
        link.href = path.split("/").map(encodeURIComponent).join("/");
        link.setAttribute("download", fileName);
        fileType.textContent = "(" + fileName.split(".").pop().toUpperCase() + ")";
        link.hidden = false;
        unavailable.hidden = true;
    }

    async function getQuestionCount(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error("Quiz file returned HTTP " + response.status + ".");
        const markdown = await response.text();
        const questionSection = markdown.split(/^#{0,6}\s*Answer Key(?:\s+with Explanations)?\s*$/im)[0];
        const boldNumberedCount = (questionSection.match(/^\s*\*\*\d+\.\*\*\s+.+$/gm) || []).length;
        const fullyBoldQuestionCount = (questionSection.match(/^\s*\*\*\d+\.\s+.+?\*\*\s*$/gm) || []).length;
        const boldQuestionCount = (questionSection.match(/^\s*\d+\.\s+\*\*.+\*\*\s*$/gm) || []).length;
        const headingQuestionCount = (questionSection.match(/^\s*#{1,6}\s*\d+\.\s+.+$/gm) || []).length;
        const plainQuestionCount = (questionSection.match(/^\s*\d+\.\s+.+$/gm) || []).length;
        const count = boldNumberedCount || fullyBoldQuestionCount || boldQuestionCount || headingQuestionCount || plainQuestionCount;
        if (!count) throw new Error("No numbered questions were found.");
        return count;
    }

    function showError(message) {
        elements.error.textContent = message;
        elements.error.hidden = false;
    }

    elements.classSelect.addEventListener("change", updateSubjects);
    elements.subjectSelect.addEventListener("change", updateChapters);
    elements.chapterSelect.addEventListener("change", updateChapterDetails);
    elements.start.addEventListener("click", function () {
        const grade = selectedClass();
        const subject = selectedSubject();
        const chapter = selectedChapter();
        if (!chapter || !chapter.quizFile || elements.start.disabled) return;
        const params = new URLSearchParams({
            class: grade.id,
            subject: subject.id,
            chapter: chapter.id,
        });
        window.location.href = "quiz-session.html?" + params.toString();
    });

    loadRegistry();
}());
