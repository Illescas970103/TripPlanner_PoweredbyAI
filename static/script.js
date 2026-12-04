let currentThreadId = localStorage.getItem("travel_thread_id") || null;
let latestAnswerMarkdown = "";
let progressTimer = null;

// Approximate moments (ms) at which each agent starts. The backend runs them
// in sequence but does not stream progress, so this is a visual estimate.
const STEP_TIMINGS = [0, 2500, 5000, 10000];

function setPrompt(text) {
    const input = document.getElementById("userInput");
    input.value = text;
    input.focus();
}

function newTrip() {
    currentThreadId = null;
    latestAnswerMarkdown = "";
    localStorage.removeItem("travel_thread_id");

    document.getElementById("userInput").value = "";
    document.getElementById("resultSection").classList.add("hidden");
    document.getElementById("resultBox").innerHTML = "";
    hideError();

    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("userInput").focus();
}

function setStep(activeIndex) {
    document.querySelectorAll("#progress .steps li").forEach((li, i) => {
        li.classList.toggle("done", i < activeIndex);
        li.classList.toggle("active", i === activeIndex);
    });
}

function startProgress() {
    const progress = document.getElementById("progress");
    progress.classList.remove("hidden");
    setStep(0);

    const started = Date.now();
    progressTimer = setInterval(() => {
        const elapsed = Date.now() - started;
        let step = 0;
        STEP_TIMINGS.forEach((t, i) => { if (elapsed >= t) step = i; });
        setStep(step);
    }, 250);
}

function stopProgress() {
    clearInterval(progressTimer);
    progressTimer = null;
    document.getElementById("progress").classList.add("hidden");
}

function setLoading(isLoading) {
    const sendBtn = document.getElementById("sendBtn");
    const btnText = document.getElementById("btnText");
    const btnLoader = document.getElementById("btnLoader");

    sendBtn.disabled = isLoading;
    btnText.classList.toggle("hidden", isLoading);
    btnLoader.classList.toggle("hidden", !isLoading);

    if (isLoading) {
        startProgress();
    } else {
        stopProgress();
    }
}

function showError(message) {
    const errorBox = document.getElementById("errorBox");
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

function hideError() {
    const errorBox = document.getElementById("errorBox");
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
}

function showResult(answer, threadId) {
    latestAnswerMarkdown = answer;

    const resultSection = document.getElementById("resultSection");
    const resultBox = document.getElementById("resultBox");
    const threadInfo = document.getElementById("threadInfo");

    if (typeof marked !== "undefined") {
        resultBox.innerHTML = marked.parse(answer);
        resultBox.querySelectorAll("a").forEach((a) => {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        });
    } else {
        resultBox.innerText = answer;
    }

    threadInfo.textContent = `Thread ID: ${threadId}`;
    resultSection.classList.remove("hidden");
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function sendMessage() {
    hideError();

    const input = document.getElementById("userInput");
    const message = input.value.trim();

    if (!message) {
        showError("Tell us where you want to go first.");
        input.focus();
        return;
    }

    if (document.getElementById("sendBtn").disabled) {
        return;
    }

    setLoading(true);

    try {
        const response = await fetch("/api/travel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: message, thread_id: currentThreadId })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Something went wrong.");
        }

        currentThreadId = data.thread_id;
        localStorage.setItem("travel_thread_id", currentThreadId);

        showResult(data.answer, data.thread_id);

    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(false);
    }
}

function flashButton(button, text) {
    const oldText = button.textContent;
    button.textContent = text;
    setTimeout(() => { button.textContent = oldText; }, 1400);
}

function copyResult() {
    const text = document.getElementById("resultBox").innerText;

    if (!text) {
        return;
    }

    navigator.clipboard.writeText(text)
        .then(() => flashButton(document.querySelector(".copy-btn"), "Copied"))
        .catch(() => showError("Could not copy result."));
}

function downloadPDF() {
    const pdfContent = document.getElementById("pdfContent");

    if (!latestAnswerMarkdown || !pdfContent) {
        showError("No trip plan available to download.");
        return;
    }

    const downloadBtn = document.querySelector(".download-btn");
    const oldText = downloadBtn.textContent;

    downloadBtn.textContent = "Preparing…";
    downloadBtn.disabled = true;

    // Force the light palette so the PDF stays readable in dark mode.
    pdfContent.classList.add("exporting");

    const options = {
        margin: 0.5,
        filename: "trip-plan.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] }
    };

    const restore = () => {
        pdfContent.classList.remove("exporting");
        downloadBtn.textContent = oldText;
        downloadBtn.disabled = false;
    };

    html2pdf()
        .set(options)
        .from(pdfContent)
        .save()
        .then(restore)
        .catch(() => {
            restore();
            showError("Could not download PDF.");
        });
}

document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        sendMessage();
    }
});
