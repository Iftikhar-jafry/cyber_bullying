chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "scan_page") {
        // We pass 'sendResponse' to our async function so it can answer later
        analyzePage(sendResponse);
        return true; // Keeps the connection open while we fetch
    }
});

async function analyzePage(sendResponse) {
    const pageText = document.body.innerText;

    try {
        // 1. Send Text to Python
        const response = await fetch('http://127.0.0.1:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: pageText })
        });

        if (!response.ok) {
            throw new Error('Server returned error');
        }

        const data = await response.json();

        // 2. Process & Reply directly to Popup
        if (data.is_bully && data.toxic_phrases.length > 0) {
            highlightPhrases(data.toxic_phrases); // Call your highlight function
            sendResponse({ is_bully: true, count: data.toxic_phrases.length });
        } else {
            sendResponse({ is_bully: false, count: 0 });
        }

    } catch (error) {
        console.error("Connection Failed:", error);
        // Tell the popup that python failed
        sendResponse({ is_bully: null, error: error.message });
    }
}

// --- KEEP YOUR EXISTING highlightPhrases FUNCTION BELOW ---
// (Paste your smart highlighting logic here)
function highlightPhrases(rawPhrases) {
    // ... paste your existing highlight logic here ...
    // (I am omitting it to save space, but you MUST keep it!)
    console.log("Raw phrases from Python:", rawPhrases);
    let searchTerms = [];
    rawPhrases.forEach(phrase => {
        const parts = phrase.split(/\n|\\n/); 
        parts.forEach(part => {
            const cleanPart = part.trim();
            if (cleanPart.length > 3) {
                searchTerms.push(cleanPart);
            }
        });
    });
    
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    const nodesToReplace = [];
    while (node = walker.nextNode()) {
        if (["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"].includes(node.parentNode.tagName)) continue;
        if (node.nodeValue.trim().length === 0) continue;
        nodesToReplace.push(node);
    }
    nodesToReplace.forEach(textNode => {
        let content = textNode.nodeValue;
        let parent = textNode.parentNode;
        let shouldReplace = false;
        let newHtml = content;
        searchTerms.forEach(term => {
            const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const flexiblePattern = escapedTerm.replace(/\s+/g, '[\\s\\n]+');
            const regex = new RegExp(`(${flexiblePattern})`, 'gi');
            if (regex.test(content)) {
                shouldReplace = true;
                newHtml = newHtml.replace(regex, '<span class="bully-highlight">$1</span>');
            }
        });
        if (shouldReplace) {
            const span = document.createElement('span');
            span.innerHTML = newHtml;
            parent.replaceChild(span, textNode);
        }
    });
}