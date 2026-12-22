const form = document.getElementById('scraperForm');
const btn = document.getElementById('submitBtn');
const urlInput = document.getElementById('url');
const resultContainer = document.getElementById('resultContainer');
const resultTitle = document.getElementById('resultTitle');
const resultStatus = document.getElementById('resultStatus');
const resultContent = document.getElementById('resultContent');
const statusDot = document.getElementById('statusDot');
const statusCode = document.getElementById('statusCode');

form.onsubmit = async (e) => {
    e.preventDefault();
    
    const url = urlInput.value;
    if (!url) return;

    // UI state
    btn.disabled = true;
    btn.innerHTML = '<span>Processing...</span>';
    resultContainer.style.display = 'none';
    statusDot.className = 'status-dot';
    statusCode.innerText = '';
    resultStatus.className = '';

    try {
        const origin = window.location.origin;
        const apiEndpoint = (origin === 'null' || origin.startsWith('file')) 
            ? 'http://localhost:5050/scrape' 
            : '/scrape';

        const req = await fetch(apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        if (!req.ok) {
            let errorMsg = 'Server response error';
            try {
                const errorData = await req.json();
                errorMsg = errorData.error || errorMsg;
            } catch (jsonErr) {
                errorMsg = `Status: ${req.status} - ${req.statusText}`;
            }
            throw new Error(errorMsg);
        }

        const res = await req.json();

        if (res.success) {
            statusDot.className = 'status-dot success';
            resultTitle.innerText = res.title || 'No Title Found';
            statusCode.innerText = res.status_code || 200;
            resultStatus.innerText = 'Scrape successful. Extracted data below:';
            resultStatus.className = 'success';
            
            let html = '<strong>Sample Paragraphs</strong><ul>';
            const escape = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
            if (res.sample_content && res.sample_content.length > 0) {
                res.sample_content.forEach(p => {
                    html += `<li>${escape(p)}</li>`;
                });
            } else {
                html += '<li>No paragraphs found.</li>';
            }
            html += '</ul>';

            if (res.top_links && res.top_links.length > 0) {
                html += '<strong>Top Links</strong><ul>';
                res.top_links.forEach(link => {
                    html += `<li><a href="${escape(link)}" target="_blank" rel="noopener noreferrer">${escape(link)}</a></li>`;
                });
                html += '</ul>';
            }

            resultContent.innerHTML = html;
        } else {
            throw new Error(res.error || 'Unknown server error');
        }

        resultContainer.style.display = 'block';

    } catch (err) {
        statusDot.className = 'status-dot error';
        resultTitle.innerText = 'Error';
        resultStatus.innerText = err.message === 'Failed to fetch' 
            ? 'Cannot reach Python server. Check terminal for port 5050.' 
            : err.message;
        resultStatus.className = 'error';
        resultContent.innerHTML = '';
        resultContainer.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <span>Run Scraper</span>
        `;
    }
};
