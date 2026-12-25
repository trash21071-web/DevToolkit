(function() {
    'use strict';

    // DOM Elements
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    const jsonInput = document.getElementById('json-input');
    const jsonOutput = document.getElementById('json-output');
    const jsonError = document.getElementById('json-error');
    const formatBtn = document.getElementById('format-btn');
    const compactBtn = document.getElementById('compact-btn');
    const copyBtn = document.getElementById('copy-btn');

    const logInput = document.getElementById('log-input');
    const logOutput = document.getElementById('log-output');
    const filterError = document.getElementById('filter-error');
    const filterWarn = document.getElementById('filter-warn');
    const filterInfo = document.getElementById('filter-info');
    const searchInput = document.getElementById('search-input');
    const logCount = document.getElementById('log-count');

    const unixInput = document.getElementById('unix-input');
    const unixUnit = document.getElementById('unix-unit');
    const timestampOutput = document.getElementById('timestamp-output');

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;

            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // JSON Formatter
    function highlightJSON(text) {
        if (!text) return '';

        let highlighted = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // Strings
        highlighted = highlighted.replace(/"([^"\\]|\\.)*"/g, '<span class="json-string">$&</span>');
        // Numbers
        highlighted = highlighted.replace(/-?\d+\.?\d*(?:e[+-]?\d+)?/gi, '<span class="json-number">$&</span>');
        // Booleans
        highlighted = highlighted.replace(/\b(true|false)\b/g, '<span class="json-boolean">$&</span>');
        // Null
        highlighted = highlighted.replace(/\bnull\b/g, '<span class="json-null">$&</span>');
        // Brackets
        highlighted = highlighted.replace(/[\[\]\{\}]/g, '<span class="json-bracket">$&</span>');
        // Commas
        highlighted = highlighted.replace(/,/g, '<span class="json-comma">$&</span>');
        // Keys (unquoted strings before colon)
        highlighted = highlighted.replace(/([":\[\],\s])([a-zA-Z_][a-zA-Z0-9_]*)(?=:)/g, '$1<span class="json-key">$2</span>');

        return highlighted;
    }

    function formatJSON() {
        const input = jsonInput.value.trim();
        jsonError.classList.remove('visible');
        jsonError.textContent = '';

        if (!input) {
            jsonOutput.textContent = '';
            return;
        }

        try {
            const parsed = JSON.parse(input);
            const formatted = JSON.stringify(parsed, null, 2);
            jsonOutput.innerHTML = highlightJSON(formatted);
        } catch (e) {
            jsonError.textContent = `Ошибка JSON: ${e.message}`;
            jsonError.classList.add('visible');
            jsonOutput.textContent = '';
        }
    }

    function compactJSON() {
        const input = jsonInput.value.trim();
        jsonError.classList.remove('visible');
        jsonError.textContent = '';

        if (!input) {
            jsonOutput.textContent = '';
            return;
        }

        try {
            const parsed = JSON.parse(input);
            const compacted = JSON.stringify(parsed);
            jsonOutput.textContent = compacted;
        } catch (e) {
            jsonError.textContent = `Ошибка JSON: ${e.message}`;
            jsonError.classList.add('visible');
            jsonOutput.textContent = '';
        }
    }

    function copyToClipboard(text) {
        if (!text) return;

        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Скопировано!';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 1500);
        }).catch(err => {
            console.error('Ошибка копирования:', err);
            alert('Не удалось скопировать в буфер обмена');
        });
    }

    formatBtn.addEventListener('click', formatJSON);
    compactBtn.addEventListener('click', compactJSON);
    copyBtn.addEventListener('click', () => copyToClipboard(jsonOutput.textContent));

    // Log Analyzer
    function analyzeLogs() {
        const input = logInput.value;
        const filters = {
            error: filterError.checked,
            warn: filterWarn.checked,
            info: filterInfo.checked
        };
        const search = searchInput.value.trim().toLowerCase();

        if (!input) {
            logOutput.textContent = '';
            logCount.textContent = 'Найдено строк: 0';
            return;
        }

        const lines = input.split('\n');
        const filteredLines = [];
        const errorLines = [];
        const warnLines = [];
        const infoLines = [];
        const defaultLines = [];

        lines.forEach(line => {
            const lowerLine = line.toLowerCase();
            const isError = lowerLine.includes('error');
            const isWarn = lowerLine.includes('warn');
            const isInfo = lowerLine.includes('info');

            if (filters.error && isError) errorLines.push(line);
            if (filters.warn && isWarn) warnLines.push(line);
            if (filters.info && isInfo) infoLines.push(line);
            if (!isError && !isWarn && !isInfo) defaultLines.push(line);
        });

        const displayLines = [];

        if (filters.error) displayLines.push(...errorLines);
        if (filters.warn) displayLines.push(...warnLines);
        if (filters.info) displayLines.push(...infoLines);
        displayLines.push(...defaultLines);

        if (search) {
            const filtered = displayLines.filter(line =>
                line.toLowerCase().includes(search)
            );
            displayLines.length = 0;
            displayLines.push(...filtered);
        }

        const highlightedLines = displayLines.map(line => {
            let highlighted = line
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');

            highlighted = highlighted.replace(/(ERROR)/gi, '<span class="log-error">$1</span>');
            highlighted = highlighted.replace(/(WARN)/gi, '<span class="log-warn">$1</span>');
            highlighted = highlighted.replace(/(INFO)/gi, '<span class="log-info">$1</span>');

            return highlighted;
        }).join('\n');

        logOutput.innerHTML = highlightedLines || '';
        logCount.textContent = `Найдено строк: ${displayLines.length}`;
    }

    logInput.addEventListener('input', analyzeLogs);
    filterError.addEventListener('change', analyzeLogs);
    filterWarn.addEventListener('change', analyzeLogs);
    filterInfo.addEventListener('change', analyzeLogs);
    searchInput.addEventListener('input', analyzeLogs);

    // Timestamp Converter
    function convertTimestamp() {
        const input = unixInput.value.trim();
        const unit = unixUnit.value;
        const output = document.getElementById('timestamp-output');

        if (!input) {
            output.textContent = '';
            return;
        }

        let timestamp;
        let error = '';

        try {
            if (unit === 'seconds') {
                timestamp = parseFloat(input);
                if (isNaN(timestamp) || timestamp < 0) {
                    throw new Error('Некорректное значение');
                }
                timestamp = timestamp * 1000;
            } else {
                timestamp = parseInt(input, 10);
                if (isNaN(timestamp) || timestamp < 0) {
                    throw new Error('Некорректное значение');
                }
            }
        } catch (e) {
            error = `Ошибка: ${e.message}`;
            output.textContent = error;
            return;
        }

        const date = new Date(timestamp);
        const options = {
            timeZone: 'Europe/Moscow',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        };

        const formatted = date.toLocaleString('ru-RU', options);
        const iso = date.toISOString();

        output.innerHTML = `
            <div><strong>Дата:</strong> ${formatted}</div>
            <div><strong>ISO 8601:</strong> ${iso}</div>
            <div><strong>Unix (сек):</strong> ${Math.floor(timestamp / 1000)}</div>
            <div><strong>Unix (мс):</strong> ${timestamp}</div>
        `;
    }

    function convertReverse() {
        const input = timestampOutput.textContent;
        const unixInput = document.getElementById('unix-input');

        if (!input) {
            unixInput.value = '';
            return;
        }

        const isoMatch = input.match(/ISO 8601:\s*(\S+)/);
        if (isoMatch) {
            const iso = isoMatch[1];
            const date = new Date(iso);
            const timestamp = Math.floor(date.getTime() / 1000);
            unixInput.value = timestamp.toString();
        }
    }

    unixInput.addEventListener('input', convertTimestamp);
    unixUnit.addEventListener('change', convertTimestamp);
    timestampOutput.addEventListener('click', convertReverse);

    // Initialize
    formatJSON();
    analyzeLogs();
    convertTimestamp();

})();