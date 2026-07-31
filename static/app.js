/**
 * Multi-Agent Research Intelligence Application Logic
 * Real-time SSE streaming, dynamic card updates, markdown rendering, & local history.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const researchForm = document.getElementById('research-form');
    const topicInput = document.getElementById('topic-input');
    const startBtn = document.getElementById('start-btn');
    const apiStatusBadge = document.getElementById('api-status-badge');
    const apiStatusText = document.getElementById('api-status-text');
    const overallStatus = document.getElementById('overall-status');
    const resultsSection = document.getElementById('results-section');
    const displayTopicTag = document.getElementById('display-topic-tag');
    
    const reportOutput = document.getElementById('report-output');
    const criticOutput = document.getElementById('critic-output');
    const searchOutput = document.getElementById('search-output');
    const scrapedOutput = document.getElementById('scraped-output');
    
    const copyReportBtn = document.getElementById('copy-report-btn');
    const downloadReportBtn = document.getElementById('download-report-btn');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    let currentResearchState = null;
    let eventSource = null;

    // 1. Initial Health Check
    checkApiHealth();
    loadHistory();

    async function checkApiHealth() {
        try {
            const resp = await fetch('/api/health');
            if (resp.ok) {
                const data = await resp.json();
                apiStatusText.textContent = "System API Online";
                apiStatusBadge.classList.remove('error');
            } else {
                throw new Error("API returned non-200");
            }
        } catch (err) {
            apiStatusText.textContent = "API Disconnected";
            apiStatusBadge.classList.add('error');
        }
    }

    // 2. Prompt Pills Handler
    document.querySelectorAll('.prompt-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            const topic = pill.getAttribute('data-topic');
            topicInput.value = topic;
            startResearch(topic);
        });
    });

    // 3. Form Submit Handler
    researchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const topic = topicInput.value.trim();
        if (topic) {
            startResearch(topic);
        }
    });

    // 4. Tab Navigation Logic
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // 5. Core Research Execution (SSE Stream)
    function startResearch(topic) {
        if (eventSource) {
            eventSource.close();
        }

        resetUIState(topic);
        setLoadingState(true);

        const encodedTopic = encodeURIComponent(topic);
        eventSource = new EventSource(`/api/research/stream?topic=${encodedTopic}`);

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                handleStreamEvent(data);
            } catch (err) {
                console.error("Error parsing SSE event:", err);
            }
        };

        eventSource.onerror = (err) => {
            console.error("SSE Connection error:", err);
            overallStatus.textContent = "Error in communication stream.";
            setLoadingState(false);
            if (eventSource) {
                eventSource.close();
            }
        };
    }

    function handleStreamEvent(data) {
        if (data.event === 'step_start') {
            updateAgentCardStatus(data.step, 'running', data.message);
            overallStatus.textContent = `Running Step ${data.step} of 4: ${data.name}...`;
        } else if (data.event === 'step_done') {
            updateAgentCardStatus(data.step, 'completed', `${data.name} step complete.`);
            renderStepResult(data.step, data.data);
        } else if (data.event === 'completed') {
            currentResearchState = data.state;
            overallStatus.textContent = "Pipeline execution complete!";
            setLoadingState(false);
            saveToHistory(data.state);
            if (eventSource) {
                eventSource.close();
            }
        }
    }

    // 6. UI Update Helpers
    function resetUIState(topic) {
        displayTopicTag.textContent = topic;
        resultsSection.classList.remove('hidden');

        // Reset Stepper Cards
        for (let step = 1; step <= 4; step++) {
            const card = document.getElementById(`agent-card-${step}`);
            const icon = document.getElementById(`agent-icon-${step}`);
            const progress = document.getElementById(`progress-${step}`);
            const desc = document.getElementById(`agent-desc-${step}`);

            card.className = 'agent-card';
            icon.innerHTML = '<i class="fa-regular fa-clock"></i>';
            progress.style.width = '0%';
        }

        document.getElementById('agent-desc-1').textContent = "Finds recent, reliable, and detailed web information.";
        document.getElementById('agent-desc-2').textContent = "Extracts deep article content from top search URL.";
        document.getElementById('agent-desc-3').textContent = "Synthesizes evidence into a structured research report.";
        document.getElementById('agent-desc-4').textContent = "Evaluates report quality, scores, and gives feedback.";

        // Clear Outputs
        reportOutput.innerHTML = '<div class="empty-state"><i class="fa-solid fa-spinner fa-spin"></i> Research pipeline actively executing...</div>';
        criticOutput.innerHTML = '<div class="empty-state">Waiting for Critic Agent...</div>';
        searchOutput.innerHTML = '<div class="empty-state">Waiting for Search Agent...</div>';
        scrapedOutput.innerHTML = '<div class="empty-state">Waiting for Reader Agent...</div>';
    }

    function setLoadingState(isLoading) {
        startBtn.disabled = isLoading;
        if (isLoading) {
            startBtn.querySelector('.btn-text').textContent = "Researching...";
            startBtn.querySelector('.btn-icon').className = "fa-solid fa-spinner fa-spin btn-icon";
        } else {
            startBtn.querySelector('.btn-text').textContent = "Start Research";
            startBtn.querySelector('.btn-icon').className = "fa-solid fa-paper-plane btn-icon";
        }
    }

    function updateAgentCardStatus(step, status, message) {
        const card = document.getElementById(`agent-card-${step}`);
        const icon = document.getElementById(`agent-icon-${step}`);
        const desc = document.getElementById(`agent-desc-${step}`);

        card.className = `agent-card ${status}`;
        desc.textContent = message;

        if (status === 'running') {
            icon.innerHTML = '<i class="fa-solid fa-spinner"></i>';
        } else if (status === 'completed') {
            icon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        }
    }

    function renderStepResult(step, data) {
        if (step === 1) {
            // Search Results Output
            renderSearchResults(data);
        } else if (step === 2) {
            // Reader Scraped Output
            scrapedOutput.innerHTML = `<div class="scraped-box">${escapeHtml(data)}</div>`;
        } else if (step === 3) {
            // Writer Final Report Output (Markdown)
            if (typeof marked !== 'undefined') {
                reportOutput.innerHTML = marked.parse(data);
            } else {
                reportOutput.innerHTML = `<pre>${escapeHtml(data)}</pre>`;
            }
        } else if (step === 4) {
            // Critic Feedback Output
            renderCriticFeedback(data);
        }
    }

    function renderSearchResults(text) {
        if (!text || text.includes("Error using Tavily")) {
            searchOutput.innerHTML = `<div class="empty-state">${escapeHtml(text || "No search data")}</div>`;
            return;
        }

        const items = text.split("----");
        let html = '';
        items.forEach(item => {
            if (!item.trim()) return;
            const titleMatch = item.match(/Title:\s*(.+)/);
            const urlMatch = item.match(/URL:\s*(.+)/);
            const snippetMatch = item.match(/Snippet:\s*([\s\S]+)/);

            const title = titleMatch ? titleMatch[1].trim() : 'Search Result Item';
            const url = urlMatch ? urlMatch[1].trim() : '#';
            const snippet = snippetMatch ? snippetMatch[1].trim() : item;

            html += `
                <div class="search-card-item">
                    <h4>${escapeHtml(title)}</h4>
                    <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>
                    <p>${escapeHtml(snippet)}</p>
                </div>
            `;
        });

        searchOutput.innerHTML = html || `<div class="scraped-box">${escapeHtml(text)}</div>`;
    }

    function renderCriticFeedback(feedbackText) {
        // Parse Score, Strengths, Areas to Improve, Verdict
        const scoreMatch = feedbackText.match(/Score:\s*(\d+(?:\.\d+)?(?:\/10)?)/i);
        const score = scoreMatch ? scoreMatch[1] : '8/10';
        const isMid = score.startsWith('5') || score.startsWith('6') || score.startsWith('7');

        criticOutput.innerHTML = `
            <div class="critic-card">
                <div class="critic-score-row">
                    <div>
                        <h3>Critic Evaluation Report</h3>
                        <p class="agent-role">Strict Automated Quality & Fact Check</p>
                    </div>
                    <div class="score-badge ${isMid ? 'mid' : ''}">${escapeHtml(score)}</div>
                </div>
                <div class="markdown-body">
                    ${typeof marked !== 'undefined' ? marked.parse(feedbackText) : escapeHtml(feedbackText)}
                </div>
            </div>
        `;
    }

    // 7. Copy & Download Features
    copyReportBtn.addEventListener('click', () => {
        if (!currentResearchState || !currentResearchState.report) {
            alert("No research report available to copy.");
            return;
        }
        navigator.clipboard.writeText(currentResearchState.report).then(() => {
            copyReportBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
            setTimeout(() => {
                copyReportBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy Report';
            }, 2000);
        });
    });

    downloadReportBtn.addEventListener('click', () => {
        if (!currentResearchState || !currentResearchState.report) {
            alert("No research report available to download.");
            return;
        }
        const blob = new Blob([currentResearchState.report], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Research_${(currentResearchState.topic || 'Report').replace(/[^a-zA-Z0-9]/g, '_')}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // 8. History Storage
    function saveToHistory(state) {
        try {
            let history = JSON.parse(localStorage.getItem('agent_research_history') || '[]');
            // Filter duplicates
            history = history.filter(h => h.topic.toLowerCase() !== state.topic.toLowerCase());
            history.unshift({
                topic: state.topic,
                timestamp: new Date().toLocaleTimeString(),
                state: state
            });
            if (history.length > 8) history = history.slice(0, 8);
            localStorage.setItem('agent_research_history', JSON.stringify(history));
            loadHistory();
        } catch (e) {
            console.error("Could not save to local storage", e);
        }
    }

    function loadHistory() {
        try {
            const history = JSON.parse(localStorage.getItem('agent_research_history') || '[]');
            if (history.length === 0) {
                historyList.innerHTML = '<p class="no-history">No prior sessions recorded in local session cache.</p>';
                return;
            }

            let html = '';
            history.forEach((item, index) => {
                html += `
                    <div class="history-item" data-index="${index}">
                        <i class="fa-solid fa-history"></i> ${escapeHtml(item.topic)}
                    </div>
                `;
            });
            historyList.innerHTML = html;

            document.querySelectorAll('.history-item').forEach(el => {
                el.addEventListener('click', () => {
                    const idx = el.getAttribute('data-index');
                    const savedItem = history[idx];
                    if (savedItem && savedItem.state) {
                        restoreState(savedItem.state);
                    }
                });
            });
        } catch (e) {
            console.error("Error loading history", e);
        }
    }

    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem('agent_research_history');
        loadHistory();
    });

    function restoreState(state) {
        currentResearchState = state;
        displayTopicTag.textContent = state.topic;
        resultsSection.classList.remove('hidden');

        for (let step = 1; step <= 4; step++) {
            updateAgentCardStatus(step, 'completed', 'Completed session');
        }

        renderSearchResults(state.search_results);
        scrapedOutput.innerHTML = `<div class="scraped-box">${escapeHtml(state.scraped_content || '')}</div>`;
        if (typeof marked !== 'undefined') {
            reportOutput.innerHTML = marked.parse(state.report || '');
        } else {
            reportOutput.innerHTML = `<pre>${escapeHtml(state.report || '')}</pre>`;
        }
        renderCriticFeedback(state.feedback || '');

        overallStatus.textContent = `Restored session: ${state.topic}`;
        window.scrollTo({ top: resultsSection.offsetTop - 40, behavior: 'smooth' });
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
