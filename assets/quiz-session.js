(function () {
    "use strict";

    const QUIZ_SET_SIZE = 10;
    const DEFAULT_SECONDS_PER_QUESTION = 40;
    const SCIENCE_SECONDS_PER_QUESTION = 70;
    const elements = {
        loading: document.getElementById("loading-state"),
        error: document.getElementById("error-state"),
        errorMessage: document.getElementById("error-message"),
        retryLoad: document.getElementById("retry-load"),
        setPanel: document.getElementById("quiz-set-panel"),
        setList: document.getElementById("quiz-set-list"),
        setCount: document.getElementById("quiz-set-count"),
        intro: document.getElementById("intro-panel"),
        classLabel: document.getElementById("class-label"),
        subjectLabel: document.getElementById("session-subject"),
        chapterTitle: document.getElementById("chapter-title"),
        chapterDescription: document.getElementById("chapter-description"),
        introTitle: document.getElementById("intro-title"),
        introQuestionCount: document.getElementById("intro-question-count"),
        introTimeLimit: document.getElementById("intro-time-limit"),
        start: document.getElementById("start-quiz"),
        backToQuizSets: document.getElementById("back-to-quiz-sets"),
        resultsBackToQuizSets: document.getElementById("results-back-to-quiz-sets"),
        quiz: document.getElementById("quiz-panel"),
        timer: document.getElementById("quiz-timer"),
        timerCard: document.getElementById("timer-card"),
        timerLabel: document.getElementById("timer-label"),
        counter: document.getElementById("question-counter"),
        answeredCounter: document.getElementById("answered-counter"),
        progress: document.getElementById("quiz-progress"),
        progressFill: document.getElementById("progress-fill"),
        questionNumber: document.getElementById("question-number"),
        questionText: document.getElementById("question-text"),
        options: document.getElementById("options-list"),
        feedback: document.getElementById("feedback"),
        feedbackIcon: document.getElementById("feedback-icon"),
        feedbackTitle: document.getElementById("feedback-title"),
        feedbackCopy: document.getElementById("feedback-copy"),
        previous: document.getElementById("previous-question"),
        next: document.getElementById("next-question"),
        finish: document.getElementById("finish-quiz"),
        results: document.getElementById("results-panel"),
        resultEyebrow: document.getElementById("result-eyebrow"),
        performance: document.getElementById("performance-message"),
        score: document.getElementById("score-value"),
        percentage: document.getElementById("score-percentage"),
        correctCount: document.getElementById("correct-count"),
        incorrectCount: document.getElementById("incorrect-count"),
        timeTaken: document.getElementById("time-taken"),
        review: document.getElementById("review-list"),
        retake: document.getElementById("retake-quiz"),
        headerNotes: document.getElementById("header-notes"),
        headerNotesUnavailable: document.getElementById("header-notes-unavailable"),
        introNotes: document.getElementById("intro-notes"),
        introNotesUnavailable: document.getElementById("intro-notes-unavailable"),
        resultsNotes: document.getElementById("results-notes")
    };

    let questionBank = [];
    let quizSets = [];
    let questions = [];
    let selectedSetIndex = -1;
    let secondsPerQuestion = DEFAULT_SECONDS_PER_QUESTION;
    let currentIndex = 0;
    let answers = new Map();
    let questionTimeRemaining = new Map();
    let expiredQuestions = new Set();
    let remainingSeconds = 0;
    let startedAt = 0;
    let deadlineAt = 0;
    let timerId = null;
    let quizFinished = false;

    function parseQuiz(markdown) {
        const questionsList = [];
        const answerKey = new Map();
        const answerExplanations = new Map();
        let currentQuestion = null;
        let inAnswerKey = false;
        const lines = markdown.split(/\r?\n/);

        function hasFollowingOptions(startIndex) {
            for (let index = startIndex + 1; index < Math.min(startIndex + 15, lines.length); index += 1) {
                const l = lines[index].trim();
                if (/^\s*(?:[-*]\s*)?(?:\*\*)?[A-D][.)]\)?\s*/i.test(l)) return true;
                if (/^\s*(?:\*\*)?(?:Q)?\d+\.(?:\*\*)?/i.test(l) || /Answer Key/i.test(l) || /^#{1,6}\s/.test(l)) return false;
            }
            return false;
        }

        lines.forEach(function (line, lineIndex) {
            const trimmed = line.trim();
            if (/Answer Key/i.test(trimmed)) {
                inAnswerKey = true;
                currentQuestion = null;
                return;
            }
            if (/^#{1,6}\s*Session\s+(\d+)/i.test(trimmed)) {
                inAnswerKey = false;
                currentQuestion = null;
            }

            if (inAnswerKey) {
                const keyEntry = line.match(/^\s*(?:\*\*|\*)?(?:Q)?(\d+)\.?(?:\*\*|\*)?\s+[:\-–—]?\s*(?:\*\*|\*)?([A-D])[)\.]*(?:\*\*|\*)?/i);
                if (keyEntry) {
                    answerKey.set(Number(keyEntry[1]), keyEntry[2].toUpperCase());
                }
                const tableEntries = /\|\s*(?:\*\*|\*)?(?:Q)?(\d+)\.?(?:\*\*|\*)?\s*\|\s*(?:\*\*|\*)?([A-D])[)\.]*(?:\*\*|\*)?\s*(?=\||$)/gi;
                let tableEntry;
                while ((tableEntry = tableEntries.exec(line)) !== null) {
                    answerKey.set(Number(tableEntry[1]), tableEntry[2].toUpperCase());
                }
                return;
            }

            const optionMatch = line.match(/^\s*(?:[-*]\s*)?(?:\*\*)?([A-D])[.)]\)?(?:\*\*)?\s*(.*?)\s*$/);
            if (optionMatch && currentQuestion) {
                currentQuestion.options.push({
                    letter: optionMatch[1].toUpperCase(),
                    text: optionMatch[2].replace(/\\\s*$/, '').trim()
                });
                return;
            }

            const inlineAnswer = line.match(/^\s*\*\*Answer:\s*([A-D])(?:[.)])/i);
            if (inlineAnswer && currentQuestion) {
                answerKey.set(currentQuestion.number, inlineAnswer[1].toUpperCase());
                return;
            }

            const explanationMatch = line.match(/^\s*(?:\*\*)?(?:Explanation|Key takeaway):(?:\*\*)?\s*(.+)$/i);
            if (explanationMatch && currentQuestion) {
                currentQuestion.explanation = explanationMatch[1].trim();
                return;
            }

            const standardQuestion = line.match(/^\s*#{0,6}\s*(\d+)\.\s+\*\*(.+?)\*\*\s*$/);
            const boldNumberQuestion = line.match(/^\s*#{0,6}\s*\*\*(?:Q)?(\d+)\.\*\*\s*(.+?)\s*$/i);
            const fullyBoldQuestion = line.match(/^\s*#{0,6}\s*\*\*(?:Q)?(\d+)\.\s+(.+?)\*\*\s*$/i);
            const qPrefixQuestion = line.match(/^\s*#{0,6}\s*Q(\d+)\.\s+(.+?)\s*$/i);

            let plainQuestion = null;
            if (!currentQuestion || currentQuestion.options.length > 0) {
                if (hasFollowingOptions(lineIndex)) {
                    plainQuestion = line.match(/^\s*#{0,6}\s*(\d+)\.\s+(.+?)\s*$/i);
                }
            }

            const questionMatch = standardQuestion || boldNumberQuestion || fullyBoldQuestion || qPrefixQuestion || plainQuestion;
            if (questionMatch) {
                const rawNum = Number(questionMatch[1]);
                const text = (standardQuestion ? standardQuestion[2] : questionMatch[2]).trim().replace(/\\\s*$/, '').replace(/^\*\*/, '').replace(/\*\*$/, '');
                currentQuestion = {
                    number: rawNum,
                    text: text,
                    options: [],
                    explanation: ""
                };
                questionsList.push(currentQuestion);
                return;
            }

            if (currentQuestion && currentQuestion.options.length === 0) {
                if (trimmed && !/^#{1,6}\s/.test(trimmed)) {
                    currentQuestion.text += '\n' + trimmed;
                }
            }
        });

        const parsed = questionsList.sort(function (a, b) { return a.number - b.number; });
        if (!parsed.length) throw new Error("No numbered multiple-choice questions were found.");
        parsed.forEach(function (question) {
            question.correctLetter = answerKey.get(question.number);
            if (question.options.length < 2 || !question.correctLetter ||
                !question.options.some(function (option) { return option.letter === question.correctLetter; })) {
                throw new Error("Question " + question.number + " is missing options or a valid answer-key entry.");
            }
            const correctOption = question.options.find(function (option) {
                return option.letter === question.correctLetter;
            });
            question.correctText = correctOption.text;
            question.explanation = question.explanation || answerExplanations.get(question.number) ||
                "Key takeaway: " + correctOption.text;
        });
        return parsed;
    }

    function shuffle(items) {
        const shuffled = items.slice();
        for (let index = shuffled.length - 1; index > 0; index -= 1) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            const temporary = shuffled[index];
            shuffled[index] = shuffled[swapIndex];
            shuffled[swapIndex] = temporary;
        }
        return shuffled;
    }

    async function fetchJson(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error(path + " returned HTTP " + response.status + ".");
        return response.json();
    }

    async function fetchText(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error(path + " returned HTTP " + response.status + ".");
        return response.text();
    }

    function resolveChapter(registry) {
        const params = new URLSearchParams(window.location.search);
        const grade = registry.classes.find(function (item) { return item.id === params.get("class"); });
        const subject = grade && grade.subjects.find(function (item) { return item.id === params.get("subject"); });
        const chapter = subject && subject.chapters.find(function (item) { return item.id === params.get("chapter"); });
        if (!grade || !subject || !chapter) {
            throw new Error("Choose a class, subject, and chapter from the StudySpace home page.");
        }
        if (!chapter.quizFile) throw new Error("A quiz has not been added for this chapter yet. Please choose another chapter.");
        return { grade: grade, subject: subject, chapter: chapter };
    }

    function setNotesLink(link, unavailable, path) {
        if (!path) {
            link.hidden = true;
            link.removeAttribute("href");
            unavailable.hidden = false;
            return;
        }
        const fileName = path.split("/").pop();
        link.href = path.split("/").map(encodeURIComponent).join("/");
        link.setAttribute("download", fileName);
        const fileType = "(" + fileName.split(".").pop().toUpperCase() + ")";
        link.querySelector("[data-notes-type]").textContent = fileType;
        link.hidden = false;
        unavailable.hidden = true;
    }

    async function loadQuiz() {
        elements.loading.hidden = false;
        elements.error.hidden = true;
        elements.setPanel.hidden = true;
        elements.intro.hidden = true;
        elements.quiz.hidden = true;
        elements.timerCard.hidden = true;
        try {
            const registry = await fetchJson("quizzes.json");
            const selection = resolveChapter(registry);
            const markdown = await fetchText(selection.chapter.quizFile);
            questionBank = parseQuiz(markdown);
            quizSets = splitIntoQuizSets(questionBank);
            secondsPerQuestion = selection.subject.id === "science"
                ? SCIENCE_SECONDS_PER_QUESTION
                : DEFAULT_SECONDS_PER_QUESTION;
            selectedSetIndex = -1;

            const chapterTitle = selection.chapter.title;
            elements.classLabel.textContent = selection.grade.name.toUpperCase();
            elements.subjectLabel.textContent = selection.subject.name.toUpperCase() + " · CHAPTER QUIZ";
            elements.chapterTitle.textContent = chapterTitle;
            elements.chapterDescription.textContent = selection.chapter.description || "Test what you know, one question at a time.";
            elements.timerLabel.textContent = "TIME PER QUESTION";
            elements.timerCard.classList.remove("is-warning");
            document.title = chapterTitle + " Quiz | Santosh TechWorks";
            renderQuizSets();
            setNotesLink(elements.headerNotes, elements.headerNotesUnavailable, selection.chapter.notesFile);
            setNotesLink(elements.introNotes, elements.introNotesUnavailable, selection.chapter.notesFile);
            if (selection.chapter.notesFile) {
                elements.resultsNotes.href = selection.chapter.notesFile.split("/").map(encodeURIComponent).join("/");
                elements.resultsNotes.setAttribute("download", selection.chapter.notesFile.split("/").pop());
                elements.resultsNotes.querySelector("[data-notes-type]").textContent =
                    "(" + selection.chapter.notesFile.split(".").pop().toUpperCase() + ")";
                elements.resultsNotes.hidden = false;
            } else {
                elements.resultsNotes.hidden = true;
                elements.resultsNotes.removeAttribute("href");
            }

            elements.loading.hidden = true;
            elements.setPanel.hidden = false;
        } catch (error) {
            elements.loading.hidden = true;
            elements.error.hidden = false;
            elements.errorMessage.textContent = error.message || "Please refresh the page and try again.";
        }
    }

    function splitIntoQuizSets(items) {
        const sets = [];
        for (let index = 0; index < items.length; index += QUIZ_SET_SIZE) {
            sets.push(items.slice(index, index + QUIZ_SET_SIZE));
        }
        return sets;
    }

    function renderQuizSets() {
        elements.setList.replaceChildren();
        elements.setCount.textContent = quizSets.length + (quizSets.length === 1 ? " quiz set" : " quiz sets");
        quizSets.forEach(function (set, index) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "quiz-set-choice";
            const number = document.createElement("span");
            number.className = "quiz-set-number";
            number.setAttribute("aria-hidden", "true");
            number.textContent = String(index + 1).padStart(2, "0");
            const content = document.createElement("span");
            content.className = "quiz-set-content";
            const title = document.createElement("strong");
            title.className = "quiz-set-title";
            title.textContent = "Quiz Set " + (index + 1);
            const metadata = document.createElement("span");
            metadata.className = "quiz-set-meta";
            const questionCount = document.createElement("span");
            questionCount.textContent = set.length + (set.length === 1 ? " question" : " questions");
            const timePerQuestion = document.createElement("span");
            timePerQuestion.textContent = secondsPerQuestion + " sec each";
            metadata.append(questionCount, timePerQuestion);
            content.append(title, metadata);
            const arrow = document.createElement("span");
            arrow.className = "quiz-set-arrow";
            arrow.setAttribute("aria-hidden", "true");
            arrow.textContent = "→";
            button.setAttribute("aria-label", title.textContent + ", " + set.length + " questions, " +
                secondsPerQuestion + " seconds per question");
            button.append(number, content, arrow);
            button.addEventListener("click", function () { selectQuizSet(index); });
            elements.setList.appendChild(button);
        });
    }

    function selectQuizSet(index) {
        const set = quizSets[index];
        if (!set) return;
        selectedSetIndex = index;
        questions = shuffle(set);
        answers = new Map();
        questionTimeRemaining = new Map();
        expiredQuestions = new Set();
        remainingSeconds = secondsPerQuestion;
        quizFinished = false;
        elements.introTitle.textContent = "Quiz Set " + (index + 1);
        elements.introQuestionCount.textContent = String(questions.length);
        elements.introTimeLimit.textContent = secondsPerQuestion + " sec / question";
        elements.timer.textContent = formatCountdown(secondsPerQuestion);
        elements.timerLabel.textContent = "TIME PER QUESTION";
        elements.timerCard.classList.remove("is-warning");
        elements.timerCard.hidden = false;
        elements.setPanel.hidden = true;
        elements.results.hidden = true;
        elements.quiz.hidden = true;
        elements.intro.hidden = false;
    }

    function backToQuizSets() {
        window.clearInterval(timerId);
        timerId = null;
        deadlineAt = 0;
        elements.timerCard.hidden = true;
        elements.intro.hidden = true;
        elements.quiz.hidden = true;
        elements.results.hidden = true;
        elements.setPanel.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainder = seconds % 60;
        return [hours, minutes, remainder].map(function (value) {
            return String(value).padStart(2, "0");
        }).join(":");
    }

    function formatCountdown(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainder = seconds % 60;
        return [minutes, remainder].map(function (value) {
            return String(value).padStart(2, "0");
        }).join(":");
    }

    function updateTimer() {
        remainingSeconds = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
        elements.timer.textContent = formatCountdown(remainingSeconds);
        const currentQuestion = questions[currentIndex];
        if (currentQuestion) questionTimeRemaining.set(currentQuestion.number, remainingSeconds);
        const warning = remainingSeconds <= 10 && remainingSeconds > 0;
        elements.timerCard.classList.toggle("is-warning", warning);
        elements.timerLabel.textContent = "TIME LEFT";
        if (remainingSeconds <= 0) timeOutQuestion();
    }

    function startQuestionTimer() {
        window.clearInterval(timerId);
        timerId = null;
        const question = questions[currentIndex];
        if (!questionTimeRemaining.has(question.number)) {
            questionTimeRemaining.set(question.number, secondsPerQuestion);
        }
        remainingSeconds = questionTimeRemaining.get(question.number);
        elements.timer.textContent = formatCountdown(remainingSeconds);
        elements.timerCard.classList.remove("is-warning");
        if (remainingSeconds <= 0) {
            deadlineAt = 0;
            elements.timerLabel.textContent = "TIME UP";
            return;
        }
        elements.timerLabel.textContent = "TIME LEFT";
        deadlineAt = Date.now() + remainingSeconds * 1000;
        timerId = window.setInterval(updateTimer, 1000);
    }

    function timeOutQuestion() {
        window.clearInterval(timerId);
        timerId = null;
        deadlineAt = 0;
        const question = questions[currentIndex];
        questionTimeRemaining.set(question.number, 0);
        if (!answers.has(question.number)) expiredQuestions.add(question.number);
        if (currentIndex === questions.length - 1) {
            finishQuiz(true);
            return;
        }
        currentIndex += 1;
        renderQuestion();
        elements.questionText.focus();
        startQuestionTimer();
    }

    function startQuiz() {
        if (!questions.length || quizFinished) return;
        currentIndex = 0;
        answers = new Map();
        questionTimeRemaining = new Map();
        expiredQuestions = new Set();
        startedAt = Date.now();
        elements.intro.hidden = true;
        elements.results.hidden = true;
        elements.quiz.hidden = false;
        renderQuestion();
        startQuestionTimer();
        elements.questionText.focus();
    }

    function cleanMathText(text) {
        if (!text) return "";
        let s = text;
        s = s.replace(/\\angle\b/g, "∠");
        s = s.replace(/\\rightarrow\b/g, "→");
        s = s.replace(/\\times\b/g, "×");
        s = s.replace(/\\div\b/g, "÷");
        s = s.replace(/\\circ\b/g, "°");
        s = s.replace(/\\theta\b/g, "θ");
        s = s.replace(/\\pi\b/g, "π");
        s = s.replace(/\\pm\b/g, "±");
        s = s.replace(/\\ge\b/g, "≥");
        s = s.replace(/\\le\b/g, "≤");
        s = s.replace(/\\neq\b/g, "≠");
        s = s.replace(/\\text\{([^}]+)\}/g, "$1");
        s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1/$2");
        s = s.replace(/\$([^$]+)\$/g, function (match, inner) { return inner.trim(); });
        return s;
    }

    function parseInlineMarkdown(text) {
        text = cleanMathText(text);
        const regex = /(\*\*|__|`|\*|_)(.*?)\1/g;
        const tokens = [];
        let lastIndex = 0;
        let match;
        while ((match = regex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                tokens.push({ type: "text", value: text.slice(lastIndex, match.index) });
            }
            const delim = match[1];
            const content = match[2];
            let type = "text";
            if (delim === "**" || delim === "__") type = "bold";
            else if (delim === "*" || delim === "_") type = "italic";
            else if (delim === "`") type = "code";
            tokens.push({ type: type, value: content });
            lastIndex = regex.lastIndex;
        }
        if (lastIndex < text.length) {
            tokens.push({ type: "text", value: text.slice(lastIndex) });
        }
        return tokens;
    }

    function appendFormattedText(parent, text) {
        if (!text) return;
        const tokens = parseInlineMarkdown(text);
        tokens.forEach(function (token) {
            if (token.type === "text") {
                parent.appendChild(document.createTextNode(token.value));
            } else if (token.type === "bold") {
                const strong = document.createElement("strong");
                strong.textContent = token.value;
                parent.appendChild(strong);
            } else if (token.type === "italic") {
                const em = document.createElement("em");
                em.textContent = token.value;
                parent.appendChild(em);
            } else if (token.type === "code") {
                const code = document.createElement("code");
                code.textContent = token.value;
                parent.appendChild(code);
            }
        });
    }

    function createTableNode(tableLines) {
        function splitRow(line) {
            let trimmed = line.trim();
            if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
            if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
            return trimmed.split("|").map(function (cell) { return cell.trim(); });
        }

        const headerCells = splitRow(tableLines[0]);
        const alignCells = tableLines.length > 1 ? splitRow(tableLines[1]) : [];
        const alignments = alignCells.map(function (cell) {
            const left = cell.startsWith(":");
            const right = cell.endsWith(":");
            if (left && right) return "center";
            if (right) return "right";
            if (left) return "left";
            return "";
        });

        const dataRows = tableLines.slice(2).map(splitRow);

        const container = document.createElement("div");
        container.className = "quiz-table-container";

        const table = document.createElement("table");
        table.className = "quiz-table";

        const thead = document.createElement("thead");
        const trHead = document.createElement("tr");
        headerCells.forEach(function (headerText, index) {
            const th = document.createElement("th");
            if (alignments[index]) th.style.textAlign = alignments[index];
            appendFormattedText(th, headerText);
            trHead.appendChild(th);
        });
        thead.appendChild(trHead);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        dataRows.forEach(function (rowCells) {
            const tr = document.createElement("tr");
            headerCells.forEach(function (_, index) {
                const td = document.createElement("td");
                const cellText = rowCells[index] !== undefined ? rowCells[index] : "";
                if (alignments[index]) td.style.textAlign = alignments[index];
                appendFormattedText(td, cellText);
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        container.appendChild(table);

        return container;
    }

    function renderFormattedContent(targetElement, markdownText) {
        targetElement.replaceChildren();
        if (!markdownText) return;

        const lines = markdownText.split(/\r?\n/);
        let i = 0;

        function isSeparatorLine(line) {
            if (!line || !line.includes("|")) return false;
            const trimmed = line.trim();
            return /^\s*\|?\s*:?-+:?\s*(\||\+)\s*:?-+:?\s*/.test(trimmed) &&
                !/[a-zA-Z0-9]/.test(trimmed);
        }

        function isTableLine(line) {
            return Boolean(line && line.trim() && line.includes("|"));
        }

        while (i < lines.length) {
            if (i + 1 < lines.length && isTableLine(lines[i]) && isSeparatorLine(lines[i + 1])) {
                const tableLines = [lines[i], lines[i + 1]];
                i += 2;
                while (i < lines.length && isTableLine(lines[i]) && !isSeparatorLine(lines[i])) {
                    tableLines.push(lines[i]);
                    i += 1;
                }
                const tableNode = createTableNode(tableLines);
                targetElement.appendChild(tableNode);
                continue;
            }

            const paragraphLines = [];
            while (i < lines.length && !(i + 1 < lines.length && isTableLine(lines[i]) && isSeparatorLine(lines[i + 1]))) {
                paragraphLines.push(lines[i]);
                i += 1;
            }

            if (paragraphLines.length) {
                const textBlock = paragraphLines.join("\n").trim();
                if (textBlock) {
                    const paragraphs = textBlock.split(/\n\s*\n/);
                    paragraphs.forEach(function (pText) {
                        const p = document.createElement("p");
                        p.className = "question-paragraph";
                        const pLines = pText.split(/\r?\n/);
                        pLines.forEach(function (pLine, lineIdx) {
                            if (lineIdx > 0) p.appendChild(document.createElement("br"));
                            appendFormattedText(p, pLine.trim());
                        });
                        targetElement.appendChild(p);
                    });
                }
            }
        }
    }

    function renderQuestion() {
        const question = questions[currentIndex];
        const selected = answers.get(question.number);
        elements.counter.textContent = "Question " + (currentIndex + 1) + " of " + questions.length;
        elements.answeredCounter.textContent = answers.size + " answered";
        elements.questionNumber.textContent = String(currentIndex + 1).padStart(2, "0");
        renderFormattedContent(elements.questionText, question.text);
        const progress = Math.round(((currentIndex + 1) / questions.length) * 100);
        elements.progressFill.style.width = progress + "%";
        elements.progress.setAttribute("aria-valuenow", String(progress));
        elements.progress.setAttribute("aria-valuetext", "Question " + (currentIndex + 1) + " of " + questions.length);
        elements.previous.disabled = currentIndex === 0;
        elements.next.innerHTML = currentIndex === questions.length - 1
            ? "Finish quiz <span aria-hidden=\"true\">✓</span>"
            : "Next question <span aria-hidden=\"true\">→</span>";
        elements.options.replaceChildren();

        const expired = expiredQuestions.has(question.number);
        question.options.forEach(function (option) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "option";
            button.disabled = Boolean(selected) || expired;
            button.setAttribute("aria-pressed", selected === option.letter ? "true" : "false");
            if (selected && option.letter === question.correctLetter) button.classList.add("is-correct");
            if (selected === option.letter && selected !== question.correctLetter) button.classList.add("is-incorrect");
            const letter = document.createElement("span");
            letter.className = "option-letter";
            letter.textContent = option.letter;
            const text = document.createElement("span");
            text.className = "option-text";
            appendFormattedText(text, option.text);
            button.append(letter, text);
            button.addEventListener("click", function () { selectAnswer(question, option); });
            elements.options.appendChild(button);
        });
        if (expired) showTimeoutFeedback();
        else if (selected) showFeedback(question, selected);
        else elements.feedback.hidden = true;
    }

    function selectAnswer(question, option) {
        if (answers.has(question.number) || expiredQuestions.has(question.number) || quizFinished) return;
        if (deadlineAt && Date.now() >= deadlineAt) {
            timeOutQuestion();
            return;
        }
        answers.set(question.number, option.letter);
        showFeedback(question, option.letter);
        renderQuestion();
    }

    function showFeedback(question, selectedLetter) {
        const correct = selectedLetter === question.correctLetter;
        elements.feedback.hidden = false;
        elements.feedback.className = "feedback " + (correct ? "is-correct" : "is-incorrect");
        elements.feedbackIcon.textContent = correct ? "✓" : "!";
        elements.feedbackTitle.textContent = correct ? "That’s right!" : "Not quite — the answer is " + question.correctLetter + ".";
        renderFormattedContent(elements.feedbackCopy, question.explanation);
    }

    function showTimeoutFeedback() {
        elements.feedback.hidden = false;
        elements.feedback.className = "feedback is-incorrect";
        elements.feedbackIcon.textContent = "◷";
        elements.feedbackTitle.textContent = "Time ran out";
        elements.feedbackCopy.textContent = "This question was left unanswered and cannot be changed.";
    }

    function moveQuestion(offset) {
        if (deadlineAt && Date.now() >= deadlineAt) {
            timeOutQuestion();
            return;
        }
        if (offset > 0 && currentIndex === questions.length - 1) {
            finishQuiz(false);
            return;
        }
        const nextIndex = Math.max(0, Math.min(questions.length - 1, currentIndex + offset));
        if (nextIndex === currentIndex) return;
        if (remainingSeconds > 0) {
            questionTimeRemaining.set(questions[currentIndex].number,
                Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000)));
        }
        currentIndex = nextIndex;
        renderQuestion();
        startQuestionTimer();
        elements.questionText.focus();
    }

    function finishQuiz(timedOut) {
        if (quizFinished) return;
        if (!timedOut && deadlineAt && Date.now() >= deadlineAt) {
            timeOutQuestion();
            return;
        }
        if (!timedOut && answers.size < questions.length &&
            !window.confirm("You have " + (questions.length - answers.size) + " unanswered question(s). Finish and submit anyway?")) return;
        quizFinished = true;
        window.clearInterval(timerId);
        timerId = null;
        const elapsed = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
        const correct = questions.reduce(function (total, question) {
            return total + (answers.get(question.number) === question.correctLetter ? 1 : 0);
        }, 0);
        const percentage = Math.round((correct / questions.length) * 100);

        elements.quiz.hidden = true;
        elements.intro.hidden = true;
        elements.results.hidden = false;
        elements.resultEyebrow.textContent = timedOut ? "TIME IS UP" : "QUIZ COMPLETE";
        elements.score.textContent = correct + "/" + questions.length;
        elements.percentage.textContent = percentage + "%";
        elements.correctCount.textContent = String(correct);
        elements.incorrectCount.textContent = String(questions.length - correct);
        elements.timeTaken.textContent = formatTime(elapsed);
        elements.performance.textContent = performanceMessage(percentage);
        renderReview();
        elements.results.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function performanceMessage(percentage) {
        if (percentage >= 90) return "Outstanding work — you’ve mastered this chapter!";
        if (percentage >= 75) return "Great job! You have a strong understanding of the topic.";
        if (percentage >= 50) return "Good effort. Review the answers below to strengthen your knowledge.";
        return "Keep learning — the answer review is a great place to start your next revision.";
    }

    function renderReview() {
        elements.review.replaceChildren();
        questions.forEach(function (question, index) {
            const selectedLetter = answers.get(question.number);
            const selectedOption = question.options.find(function (option) { return option.letter === selectedLetter; });
            const correct = selectedLetter === question.correctLetter;
            const item = document.createElement("li");
            item.className = "review-item " + (correct ? "review-correct" : "review-incorrect");
            const title = document.createElement("div");
            title.className = "review-question";
            const number = document.createElement("span");
            number.className = "review-index";
            number.textContent = String(index + 1).padStart(2, "0") + ".";
            const prompt = document.createElement("div");
            prompt.className = "review-prompt";
            renderFormattedContent(prompt, question.text);
            title.append(number, prompt);
            item.appendChild(title);

            const yourAnswer = document.createElement("p");
            yourAnswer.className = "review-answer";
            const yourLabel = document.createElement("span");
            yourLabel.textContent = "Your answer:";
            const yourValue = document.createElement("strong");
            yourValue.className = correct ? "answer-correct" : "answer-incorrect";
            if (selectedOption) {
                yourValue.textContent = selectedOption.letter + ") ";
                appendFormattedText(yourValue, selectedOption.text);
            } else {
                yourValue.textContent = "Not answered";
            }
            yourAnswer.append(yourLabel, yourValue);

            const correctAnswer = document.createElement("p");
            correctAnswer.className = "review-answer";
            const correctLabel = document.createElement("span");
            correctLabel.textContent = "Correct answer:";
            const correctValue = document.createElement("strong");
            correctValue.className = "answer-correct";
            correctValue.textContent = question.correctLetter + ") ";
            appendFormattedText(correctValue, question.correctText);
            correctAnswer.append(correctLabel, correctValue);
            item.append(yourAnswer, correctAnswer);
            elements.review.appendChild(item);
        });
    }

    elements.start.addEventListener("click", startQuiz);
    elements.retryLoad.addEventListener("click", loadQuiz);
    elements.previous.addEventListener("click", function () { moveQuestion(-1); });
    elements.next.addEventListener("click", function () { moveQuestion(1); });
    elements.finish.addEventListener("click", function () { finishQuiz(false); });
    elements.backToQuizSets.addEventListener("click", backToQuizSets);
    elements.resultsBackToQuizSets.addEventListener("click", backToQuizSets);
    elements.retake.addEventListener("click", function () {
        questions = shuffle(quizSets[selectedSetIndex]);
        answers = new Map();
        questionTimeRemaining = new Map();
        expiredQuestions = new Set();
        currentIndex = 0;
        remainingSeconds = secondsPerQuestion;
        quizFinished = false;
        window.clearInterval(timerId);
        timerId = null;
        elements.timerCard.classList.remove("is-warning");
        elements.timerLabel.textContent = "TIME PER QUESTION";
        elements.timer.textContent = formatCountdown(secondsPerQuestion);
        elements.introQuestionCount.textContent = String(questions.length);
        elements.results.hidden = true;
        elements.intro.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    loadQuiz();
}());
