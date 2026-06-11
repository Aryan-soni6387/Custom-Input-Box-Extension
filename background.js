let isEnabled = true;
let currentMode = 'habit';
const geminiApiKey = 'AIzaSyBbji2LErZ_G5YLHPVAy3e1x04XnY3mHj4';

browser.storage.local.get(['isEnabled', 'currentMode'], (result) => {
    isEnabled = result.isEnabled !== undefined ? result.isEnabled : true;
    currentMode = result.currentMode || 'habit';
});

browser.commands.onCommand.addListener((command) => {
    if (command === "_execute_browser_action") {
        toggleExtension();
    }
});

function toggleExtension() {
    isEnabled = !isEnabled;
    browser.storage.local.set({ isEnabled });

    browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            browser.tabs.sendMessage(tabs[0].id, {
                action: 'toggleExtension',
                isEnabled: isEnabled,
                currentMode: currentMode
            });
        }
    });
}

function setExtensionEnabled(enabled) {
    isEnabled = enabled;
    browser.storage.local.set({ isEnabled });

    browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            browser.tabs.sendMessage(tabs[0].id, {
                action: 'toggleExtension',
                isEnabled: isEnabled,
                currentMode: currentMode
            });
        }
    });
}

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.action) {
        case 'getState':
            sendResponse({ isEnabled, currentMode, geminiApiKey });
            break;

        case 'setMode':
            currentMode = message.mode;
            browser.storage.local.set({ currentMode });

            browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]) {
                    browser.tabs.sendMessage(tabs[0].id, {
                        action: 'modeChanged',
                        currentMode: currentMode
                    });
                }
            });
            sendResponse({ success: true });
            break;

        case 'setEnabled':
            setExtensionEnabled(message.isEnabled);
            sendResponse({ success: true, isEnabled });
            break;

        case 'callGeminiAPI':
            callGeminiAPI(message.prompt, message.text)
                .then(response => sendResponse({ success: true, result: response }))
                .catch(error => sendResponse({ success: false, error: error.message }));
            return true;

        case 'toggleExtension':
            toggleExtension();
            sendResponse({ success: true, isEnabled });
            break;
    }
});

async function callGeminiAPI(prompt, text) {
    if (!geminiApiKey || geminiApiKey === 'YOUR_API_KEY_HERE') {
        throw new Error('API key not configured. Please set your API key in background.js');
    }

    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`;

    const requestBody = {
        contents: [{
            parts: [{
                text: `${prompt}\n\nText to enhance: "${text}"`
            }]
        }],
        generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
        }
    };

    try {
        console.log('Calling Gemini API v1:', url);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            throw new Error(`API request failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('API Response data:', data);

        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            return data.candidates[0].content.parts[0].text;
        } else {
            console.error('Unexpected API response format:', data);
            throw new Error('Invalid API response format');
        }
    } catch (error) {
        console.error('Gemini API v1 Error:', error);
        throw error;
    }
}