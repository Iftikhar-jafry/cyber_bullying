document.addEventListener('DOMContentLoaded', () => {
    const scanBtn = document.getElementById('scanBtn');
    const backBtn = document.getElementById('backBtn');
    
    // Views
    const startView = document.getElementById('start-view');
    const loadingView = document.getElementById('loading-view');
    const resultView = document.getElementById('result-view');

    // Result Elements
    const resultIcon = document.getElementById('result-icon');
    const resultTitle = document.getElementById('result-title');
    const resultDesc = document.getElementById('result-desc');

    // 1. Click Scan
    scanBtn.addEventListener('click', async () => {
        switchView(startView, loadingView);
        
        // Get the active tab
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        // Send message AND WAIT for the specific response 'res'
        chrome.tabs.sendMessage(tab.id, { action: "scan_page" }, (res) => {
            
            // A. Check if the connection failed entirely (e.g. content script missing)
            if (chrome.runtime.lastError) {
                console.error("Runtime Error:", chrome.runtime.lastError);
                showResult("error"); // Shows "Connection Error"
                return;
            }

            // B. Check if Python failed (passed from our catch block)
            if (!res || res.is_bully === null) {
                showResult("error");
            } 
            // C. Success!
            else if (res.is_bully === true) {
                showResult("danger", res.count);
            } else {
                showResult("safe");
            }
        });
    });

    // 2. Back Button
    backBtn.addEventListener('click', () => {
        switchView(resultView, startView);
    });

    // Helper Functions
    function switchView(hide, show) {
        hide.classList.remove('active');
        hide.classList.add('hidden');
        show.classList.remove('hidden');
        show.classList.add('active');
    }

    function showResult(type, count) {
        switchView(loadingView, resultView);

        if (type === "danger") {
            resultIcon.innerText = "⚠️";
            resultTitle.innerText = "Threat Detected";
            resultTitle.style.color = "#ff4d4d";
            resultDesc.innerText = `Found ${count} toxic sentences on this page. They have been highlighted in red.`;
        } else if (type === "safe") {
            resultIcon.innerText = "✅";
            resultTitle.innerText = "Page Safe";
            resultTitle.style.color = "#4ade80";
            resultDesc.innerText = "No bullying content was detected on this webpage.";
        } else {
            resultIcon.innerText = "❌";
            resultTitle.innerText = "Connection Error";
            resultTitle.style.color = "#fbbf24";
            resultDesc.innerText = "Could not connect to Python. \n1. Is app.py running? \n2. Did you refresh the webpage?";
        }
    }
});