class SmartInputAssistant {
    constructor() {
        this.isEnabled = true;
        this.currentMode = 'habit';
        this.advancedOverlay = null;
        this.apiKey = '';
        this.fixedInputElement = null; 
        this.originalInputStyle = null;
        this.init();
    }

    async init() {
        const response = await browser.runtime.sendMessage({ action: 'getState' });
        this.isEnabled = response.isEnabled;
        this.currentMode = response.currentMode;
        this.apiKey = response.geminiApiKey;

        browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sendResponse);
        });

        if (this.isEnabled) {
            this.activateCurrentMode();
        }
    }

    handleMessage(message, sendResponse) {
        switch (message.action) {
            case 'toggleExtension':
                this.isEnabled = message.isEnabled;
                this.currentMode = message.currentMode;
                if (this.isEnabled) {
                    this.activateCurrentMode();
                } else {
                    this.deactivateAllModes();
                }
                sendResponse({ success: true });
                break;

            case 'modeChanged':
                this.currentMode = message.currentMode;
                this.deactivateAllModes();
                if (this.isEnabled) {
                    this.activateCurrentMode();
                }
                sendResponse({ success: true });
                break;
        }
    }

    activateCurrentMode() {
        this.deactivateAllModes();
        if (this.currentMode === 'habit') {
            this.activateHabitMode();
        } else if (this.currentMode === 'advanced') {
            this.activateAdvancedMode();
        }
    }

    deactivateAllModes() {
        window.habitModeEnabled = false;
        window.advancedModeEnabled = false;
        const floatingContainer = document.getElementById('floatingContainer');
        const floatingBlurOverlay = document.getElementById('floatingBlurOverlay');
        if (floatingContainer) floatingContainer.style.display = 'none';
        if (floatingBlurOverlay) floatingBlurOverlay.style.display = 'none';
        if (this.advancedOverlay) {
            this.advancedOverlay.destroy();
            this.advancedOverlay = null;
        }
        if (this.fixedInputElement && this.originalInputStyle !== null) {
            this.fixedInputElement.style.cssText = this.originalInputStyle;
            this.fixedInputElement.removeAttribute('data-advanced-mode-fixed');
            this.fixedInputElement = null;
            this.originalInputStyle = null;
        }
        if (window.location.hostname.includes('chatgpt.com')) {
            advRestoreChatGPTInput();
        }
    }

    activateHabitMode() {
        window.habitModeEnabled = true;
        window.advancedModeEnabled = false;
        const floatingContainer = document.getElementById('floatingContainer');
        const floatingBlurOverlay = document.getElementById('floatingBlurOverlay');
        if (floatingContainer) floatingContainer.style.display = 'flex';
        if (floatingBlurOverlay) floatingBlurOverlay.style.display = 'block';
        if (this.fixedInputElement && this.originalInputStyle !== null) {
            this.fixedInputElement.style.cssText = this.originalInputStyle;
            this.fixedInputElement.removeAttribute('data-advanced-mode-fixed');
            this.fixedInputElement = null;
            this.originalInputStyle = null;
        }
        if (window.location.hostname.includes('chatgpt.com')) {
            advRestoreChatGPTInput();
        }
    }

    activateAdvancedMode() {
        window.advancedModeEnabled = true;
        if (!this.advancedOverlay) {
            this.advancedOverlay = new AdvancedModeOverlay();
            this.advancedOverlay.init();
        }
        const floatingContainer = document.getElementById('floatingContainer');
        const floatingBlurOverlay = document.getElementById('floatingBlurOverlay');
        if (floatingContainer) floatingContainer.style.display = 'none';
        if (floatingBlurOverlay) floatingBlurOverlay.style.display = 'none';
        if (window.location.hostname.includes('chatgpt.com')) {
            advMoveChatGPTInputToTop();
        }
        this.shiftActiveInputToTop();
    }

    shiftActiveInputToTop() {
        if (this.fixedInputElement && this.originalInputStyle !== null) {
            const oldHandle = document.getElementById('advanced-drag-handle');
            if (oldHandle && oldHandle.parentNode) oldHandle.parentNode.removeChild(oldHandle);
            this.fixedInputElement.style.cssText = this.originalInputStyle;
            this.fixedInputElement.removeAttribute('data-advanced-mode-fixed');
            this.fixedInputElement = null;
            this.originalInputStyle = null;
        }
        if (!window.advancedModeEnabled) return;

        if (window.location.host.includes('web.whatsapp.com') || window.location.host.includes('chatgpt.com')) return;

        let activeElement = document.activeElement;
        function isUsableInput(el) {
            return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
        }
        let targetInput = null;
        if (isUsableInput(activeElement)) {
            targetInput = activeElement;
        } else if (activeElement) {
            targetInput = activeElement.querySelector('input, textarea, [contenteditable="true"], [contenteditable="plaintext-only"], [contenteditable]');
        }
        if (!targetInput) {
            if (window.location.host.includes('chat.openai.com')) {
                targetInput = document.querySelector('.ProseMirror, [contenteditable="true"]');
            }
        }
        if (targetInput && isUsableInput(targetInput)) {
            this.fixedInputElement = targetInput;
            this.originalInputStyle = targetInput.getAttribute('style') || '';
            targetInput.setAttribute('data-advanced-mode-fixed', 'true');
            let topValue = '20px';
            Object.assign(targetInput.style, {
                position: 'fixed',
                top: topValue,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: '99999',
                background: '#fff',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                borderRadius: '8px',
                padding: '12px',
                minWidth: '350px',
                maxWidth: '600px',
                outline: '2px solid #007bff',
                color: '#222',
            });
            const dragHandle = document.createElement('div');
            dragHandle.id = 'advanced-drag-handle';
            dragHandle.textContent = '⇕';
            Object.assign(dragHandle.style, {
                position: 'fixed',
                top: `calc(${topValue} - 28px)`,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '32px',
                height: '16px',
                background: '#007bff',
                color: '#fff',
                borderRadius: '8px',
                textAlign: 'center',
                lineHeight: '16px',
                fontSize: '14px',
                cursor: 'move',
                zIndex: '100000',
                userSelect: 'none',
            });
            document.body.appendChild(dragHandle);
            let offsetX = 0, offsetY = 0, startX = 0, startY = 0, dragging = false;
            dragHandle.addEventListener('mousedown', (e) => {
                dragging = true;
                startX = e.clientX;
                startY = e.clientY;
                offsetX = parseInt(targetInput.style.left) || window.innerWidth / 2;
                offsetY = parseInt(targetInput.style.top) || 20;
                document.body.style.userSelect = 'none';
            });
            document.addEventListener('mousemove', onDragMove);
            document.addEventListener('mouseup', onDragEnd);
            function onDragMove(e) {
                if (!dragging) return;
                let dx = e.clientX - startX;
                let dy = e.clientY - startY;
                let newLeft = (window.innerWidth / 2) + dx;
                let newTop = offsetY + dy;
                targetInput.style.left = `${newLeft}px`;
                targetInput.style.top = `${newTop}px`;
                targetInput.style.transform = 'translateX(-50%)';
                dragHandle.style.left = `${newLeft}px`;
                dragHandle.style.top = `calc(${newTop}px - 28px)`;
            }
            function onDragEnd() {
                if (dragging) {
                    dragging = false;
                    document.body.style.userSelect = '';
                }
            }
        }
    }

}

(function () {
    if (document.getElementById("floatingContainer")) {
        return;
    }

    const blurOverlay = document.createElement("div");
    blurOverlay.id = "floatingBlurOverlay";
    Object.assign(blurOverlay.style, {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 9999,
        background: "rgba(255,255,255,0.3)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        display: "none",
        transition: "opacity 0.2s",
    });
    document.body.appendChild(blurOverlay);

    const container = document.createElement("div");
    container.id = "floatingContainer";

    const dragHandle = document.createElement("div");
    dragHandle.id = "floatingDragHandle";

    const floatInput = document.createElement("input");
    floatInput.id = "floatingInputBox";
    floatInput.placeholder = "Type here...";

    const enterButton = document.createElement("button");
    enterButton.id = "floatingEnterButton";
    enterButton.textContent = "Enter";

    container.appendChild(dragHandle);
    container.appendChild(floatInput);
    container.appendChild(enterButton);
    document.body.appendChild(container);

    Object.assign(container.style, {
        position: "fixed",
        top: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: "10001",
        background: "#fff",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        display: "none",
        flexDirection: "column",
        border: "1px solid #ccc"
    });

    Object.assign(dragHandle.style, {
        height: "12px",
        backgroundColor: "#f0f0f0",
        cursor: "move",
        borderTopLeftRadius: "8px",
        borderTopRightRadius: "8px",
        borderBottom: "1px solid #ccc"
    });

    Object.assign(floatInput.style, {
        border: "none",
        padding: "12px",
        fontSize: "16px",
        outline: "none",
        width: "400px",
        background: "transparent",
        color: "#222"
    });

    Object.assign(enterButton.style, {
        border: "none",
        padding: "0 15px",
        fontSize: "14px",
        background: "#007bff",
        color: "white",
        cursor: "pointer",
        outline: "none",
        borderBottomRightRadius: "8px"
    });

    let realInput = null;
    let isUpdating = false;
    let lastSyncedValue = null;

    function setNativeValue(element, value) {
        if (isUpdating) return;
        isUpdating = true;
        if (element.isContentEditable) {
            if (element.textContent !== value) {
                element.focus();
                const sel = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(element);
                sel.removeAllRanges();
                sel.addRange(range);
                document.execCommand('delete');
                document.execCommand('insertText', false, value);
            }
        } else {
            const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set;
            const prototype = Object.getPrototypeOf(element);
            const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;

            if (valueSetter && valueSetter !== prototypeValueSetter) {
                prototypeValueSetter.call(element, value);
            } else {
                element.value = value;
            }
        }

        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        lastSyncedValue = value;
        isUpdating = false;
    }

    floatInput.addEventListener("input", (e) => {
        if (realInput && !isUpdating) {
            if (!realInput.isContentEditable) {
                setNativeValue(realInput, e.target.value);
            }
        }
    });

    function syncFromRealInput() {
        if (realInput && !isUpdating) {
            isUpdating = true;
            if (realInput.isContentEditable) {
                floatInput.value = realInput.textContent;
            } else {
                floatInput.value = realInput.value;
            }
            isUpdating = false;
        }
    }

    document.addEventListener("input", (e) => {
        if (e.target === realInput) {
            syncFromRealInput();
        }
    });

    function makeDraggable(element, handle) {
        let offsetX, offsetY;

        const onMouseDown = (e) => {
            offsetX = e.clientX - element.offsetLeft;
            offsetY = e.clientY - element.offsetTop;
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        };

        const onMouseMove = (e) => {
            element.style.left = `${e.clientX - offsetX}px`;
            element.style.top = `${e.clientY - offsetY}px`;
            element.style.transform = 'none';
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        handle.addEventListener('mousedown', onMouseDown);
    }
    makeDraggable(container, dragHandle);

    enterButton.addEventListener('click', () => {
        if (realInput) {
            setNativeValue(realInput, floatInput.value);
            const downEvent = new KeyboardEvent('keydown', {
                bubbles: true, cancelable: true, key: 'Enter', code: 'Enter', keyCode: 13, which: 13
            });
            const upEvent = new KeyboardEvent('keyup', {
                bubbles: true, cancelable: true, key: 'Enter', code: 'Enter', keyCode: 13, which: 13
            });
            realInput.dispatchEvent(downEvent);
            realInput.dispatchEvent(upEvent);
            if (window.location.host.includes('web.whatsapp.com')) {
                const sendBtn = document.querySelector('[data-testid="send"]');
                if (sendBtn) sendBtn.click();
            }
            container.style.display = 'none';
            blurOverlay.style.display = 'none';
            realInput = null;
        }
    });

    document.addEventListener("focusin", (e) => {
        if (!window.habitModeEnabled) return;
        if (e.target.closest("#floatingContainer")) {
            return;
        }
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable) {
            realInput = e.target;
            syncFromRealInput();
            container.style.display = "flex";
            blurOverlay.style.display = "block";
            setTimeout(() => floatInput.focus(), 0);
        }
    });

    document.addEventListener("mousedown", (e) => {
        if (!window.habitModeEnabled) return;
        if (e.target.closest("#floatingContainer")) {
            return;
        }
        container.style.display = "none";
        blurOverlay.style.display = "none";
        realInput = null;
    });

    document.addEventListener("focusout", (e) => {
        if (!window.habitModeEnabled) return;
        if (e.target === realInput) {
            setTimeout(() => {
                if (document.activeElement.closest("#floatingContainer") === null) {
                    container.style.display = "none";
                    blurOverlay.style.display = "none";
                    realInput = null;
                }
            }, 100);
        }
    });

    document.addEventListener('focusin', function(e) {
        if (window.advancedModeEnabled) {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
                if (window.smartInputAssistant && typeof window.smartInputAssistant.shiftActiveInputToTop === 'function') {
                    window.smartInputAssistant.shiftActiveInputToTop();
                }
            }
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) {
            if (window.smartInputAssistant) {
                if (window.smartInputAssistant.isEnabled) {
                    window.smartInputAssistant.isEnabled = false;
                    window.smartInputAssistant.deactivateAllModes();
                } else {
                    window.smartInputAssistant.isEnabled = true;
                    window.smartInputAssistant.activateCurrentMode();
                }
            }
            e.preventDefault();
        }
    });
})();

class AdvancedModeOverlay {
    constructor() {
        this.isAdvancedMode = true;
        this.overlay = null;
        this.apiKey = '';
        this.createAdvancedOverlay();
        this.show();
        console.log('🚀 Advanced Mode: AI Web Manipulator Activated!');
    }

    async init() {
        const response = await browser.runtime.sendMessage({ action: 'getState' });
        this.apiKey = response.geminiApiKey || '';
        const apiKeyStatus = document.getElementById('api-key-status');
        if (apiKeyStatus) {
            apiKeyStatus.textContent = this.apiKey ? '✅ API key configured' : '⚠️ Set your API key in extension options';
        }
    }

    createAdvancedOverlay() {
        this.overlay = document.createElement('div');
        this.overlay.id = 'secret-ai-overlay';
        this.overlay.innerHTML = `
            <div id="ai-control-panel">
                <div class="panel-content">
                    <div class="instruction-area">
                        <input type="text" id="ai-instruction" placeholder="Try: 'make text bold and red', 'add blue border and shadow', 'change font to cursive', 'add rounded corners and padding'..." />
                        <div class="button-group">
                            <button id="execute-btn">✨ Style Editors</button>
                            <button id="clear-btn" class="secondary">🧹 Clear Effects</button>
                        </div>
                    </div>
                    <div class="status-area">
                        <div id="ai-status">Ready to style rich text editors!</div>
                        <div id="api-key-status">${this.apiKey ? '✅ API key configured' : '⚠️ Set your API key in extension options'}</div>
                        <div class="debug-info">
                            <details>
                                <summary>🔧 Debug Info</summary>
                                <div id="debug-log">No recent activity</div>
                            </details>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const styles = `
            #secret-ai-overlay {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 2147483647;
                background: #fff;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                min-width: 350px;
                max-width: 500px;
                display: none;
                flex-direction: column;
                padding: 10px;
            }

            #ai-control-panel {
                width: 100%;
            }

            .panel-content {
                padding: 15px;
                border-radius: 8px;
            }

            .instruction-area {
                margin-bottom: 15px;
            }

            #ai-instruction {
                width: 100%;
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                color: #495057;
                padding: 12px;
                border-radius: 4px;
                font-family: inherit;
                margin-bottom: 10px;
                box-sizing: border-box;
                font-size: 14px;
            }

            #ai-instruction:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
            }

            .button-group {
                display: flex;
                gap: 8px;
            }

            #execute-btn, #clear-btn {
                flex: 1;
                background: #007bff;
                color: white;
                border: none;
                padding: 8px 12px;
                cursor: pointer;
                border-radius: 4px;
                font-weight: 500;
                font-family: inherit;
                font-size: 14px;
            }

            #execute-btn:hover {
                background: #0056b3;
            }

            #clear-btn {
                background: #6c757d;
            }

            #clear-btn:hover {
                background: #545b62;
            }

            .status-area {
                font-size: 12px;
                color: #6c757d;
            }

            #ai-status {
                margin-bottom: 5px;
                padding: 8px;
                background: #e9ecef;
                border-radius: 4px;
                color: #495057;
            }

            #api-key-status {
                margin-bottom: 10px;
                font-size: 11px;
                color: #6c757d;
            }

            .debug-info {
                margin-top: 10px;
            }

            .debug-info summary {
                cursor: pointer;
                color: #007bff;
                font-weight: 500;
            }

            #debug-log {
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                padding: 8px;
                margin-top: 5px;
                border-radius: 4px;
                font-size: 10px;
                max-height: 100px;
                overflow-y: auto;
                white-space: pre-wrap;
                color: #495057;
            }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);

        document.body.appendChild(this.overlay);
        this.setupEventListeners();
        this.makeDraggable();
    }

    setupEventListeners() {
        const executeBtn = document.getElementById('execute-btn');
        const clearBtn = document.getElementById('clear-btn');
        const instructionInput = document.getElementById('ai-instruction');

        executeBtn.addEventListener('click', () => this.executeAIInstruction());
        clearBtn.addEventListener('click', () => this.clearAllEffects());

        instructionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.executeAIInstruction();
            }
        });
    }

    makeDraggable() {
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;
        let xOffset = 0;
        let yOffset = 0;

        this.overlay.addEventListener('mousedown', (e) => {
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
            isDragging = true;
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                xOffset = currentX;
                yOffset = currentY;

                this.overlay.style.transform = `translate(${currentX}px, ${currentY}px)`;
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    }

    async executeAIInstruction() {
        const instructionInput = document.getElementById('ai-instruction');
        const instruction = instructionInput.value.trim();

        if (!instruction) {
            this.updateStatus('Please enter an instruction', 'error');
            return;
        }

        this.updateStatus('Processing AI instruction...', 'loading');

        try {
            const response = await browser.runtime.sendMessage({
                action: 'callGeminiAPI',
                prompt: `You are an AI web manipulator that targets the CURRENTLY ACTIVE text input element (where the user's cursor is located) on ANY website. Generate CSS code to ${instruction}. 

IMPORTANT: The extension will apply changes ONLY to the currently focused element where the user's cursor is positioned. This works on ANY website with text input areas including:

UNIVERSAL TARGETS (works on ANY website):
- Standard HTML inputs: input[type="text"], input[type="email"], textarea
- Contenteditable elements: [contenteditable="true"], [contenteditable="plaintext-only"]
- Role-based elements: [role="textbox"], [role="combobox"], [role="searchbox"]
- Any element where the user can type text

SPECIFIC PLATFORMS:
- Social Media: Twitter, Facebook, Instagram, LinkedIn, Reddit, Discord, Slack
- Email: Gmail, Outlook, Yahoo Mail
- Chat: WhatsApp Web, Telegram Web, Teams
- Blogging: WordPress, Medium, Blogger, Tumblr, Substack
- Documentation: GitHub, GitLab, Notion, Evernote, OneNote
- Forums: Stack Overflow, Quora, any forum
- Any other website with text input areas

The extension uses a direct approach that:
1. Identifies the currently focused element (where cursor is)
2. Applies CSS styles directly to that specific element
3. Tracks modifications for easy cleanup

Return only valid CSS properties (no selectors needed) wrapped in <style> tags. You can apply ANY CSS property including:

TEXT STYLING:
- color, background-color, font-family, font-size, font-weight, font-style, text-decoration, text-align, line-height, letter-spacing, text-transform, text-shadow

BORDERS & BACKGROUNDS:
- border, border-width, border-style, border-color, border-radius, border-top, border-right, border-bottom, border-left
- background, background-image, background-size, background-position, background-repeat, background-attachment

LAYOUT & SPACING:
- padding, padding-top, padding-right, padding-bottom, padding-left, margin, margin-top, margin-right, margin-bottom, margin-left
- width, height, min-width, max-width, min-height, max-height

EFFECTS & ANIMATIONS:
- box-shadow, text-shadow, opacity, transform, transition, animation, filter, backdrop-filter
- outline, outline-width, outline-style, outline-color, outline-offset

DISPLAY & POSITIONING:
- display, position, top, right, bottom, left, z-index, float, clear
- overflow, overflow-x, overflow-y, visibility, clip

FLEXBOX & GRID:
- flex, flex-direction, flex-wrap, flex-basis, flex-grow, flex-shrink
- grid, grid-template-columns, grid-template-rows, grid-gap, align-items, justify-content

CURSOR & USER INTERACTION:
- cursor, user-select, pointer-events, resize

Examples:
- "make text bold and red": <style>font-weight: bold; color: red;</style>
- "add blue border and yellow background": <style>border: 2px solid blue; background-color: yellow;</style>
- "make text larger with shadow": <style>font-size: 18px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);</style>
- "add rounded corners and padding": <style>border-radius: 8px; padding: 15px;</style>
- "make text italic with custom font": <style>font-style: italic; font-family: 'Arial', sans-serif;</style>`,
                text: instruction
            });

            if (response.success) {
                this.applyAIResponse(response.result);
                this.updateStatus('AI instruction executed successfully!', 'success');
            } else {
                this.updateStatus('Error: ' + response.error, 'error');
            }
        } catch (error) {
            this.updateStatus('Error executing instruction: ' + error.message, 'error');
        }
    }

    applyAIResponse(rawResponse) {
        try {
            const response = this.parseLLMResponse(rawResponse);

            this.updateDebugLog(`Raw AI response: ${rawResponse}`, 'info');
            this.updateDebugLog(`Parsed response - CSS: ${response.css}, JS: ${response.js}`, 'info');

            if (response.css) {
              
                const focusedElement = this.getCurrentlyFocusedElement();

                if (focusedElement) {
                    const cssProperties = this.parseCSSToObject(response.css);

                    this.updateDebugLog(`CSS properties to apply: ${JSON.stringify(cssProperties)}`, 'info');
                    this.updateDebugLog(`Found focused element: ${focusedElement.tagName}.${focusedElement.className}`, 'info');

                    if (!focusedElement.hasAttribute('data-original-styles')) {
                        focusedElement.setAttribute('data-original-styles', focusedElement.style.cssText || '');
                    }

                    Object.assign(focusedElement.style, cssProperties);
                    focusedElement.setAttribute('data-ai-modified', 'true');

                    this.updateDebugLog(`Applied styles to focused element: ${focusedElement.tagName}.${focusedElement.className}`, 'success');
                    this.updateStatus(`Applied styles to the active input field!`, 'success');
                } else {
                    const allElements = this.targetRichTextEditors();

                    if (allElements.length > 0) {
                        const cssProperties = this.parseCSSToObject(response.css);

                        this.updateDebugLog(`CSS properties to apply: ${JSON.stringify(cssProperties)}`, 'info');
                        this.updateDebugLog(`No focused element found, applying to ${allElements.length} text input areas`, 'info');

                        allElements.forEach((element, index) => {
                            if (!element.hasAttribute('data-original-styles')) {
                                element.setAttribute('data-original-styles', element.style.cssText || '');
                            }

                            Object.assign(element.style, cssProperties);
                            element.setAttribute('data-ai-modified', 'true');

                            this.updateDebugLog(`Applied styles to element ${index}: ${element.tagName}.${element.className}`, 'success');
                        });

                        this.updateDebugLog(`Applied CSS to ${allElements.length} text input areas`, 'success');
                        this.updateStatus(`Applied styles to ${allElements.length} text input areas!`, 'success');
                    } else {
                        this.updateDebugLog('No text input elements found on this page', 'warning');
                        this.updateStatus('No text input areas found on this page', 'warning');
                    }
                }
            } else {
                this.updateDebugLog('No CSS found in AI response', 'warning');
            }

            if (response.js) {
                this.injectJavaScript(response.js);
            }

            this.updateDebugLog('AI Response applied successfully', 'success');
        } catch (error) {
            this.updateDebugLog('Error applying AI response: ' + error.message, 'error');
            this.applyFallbackEffect();
        }
    }

    parseLLMResponse(response) {
        const result = { css: null, js: null };

        const cssMatches = response.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
        if (cssMatches) {
            result.css = cssMatches.map(match => {
                return match.replace(/<style[^>]*>([\s\S]*?)<\/style>/i, '$1').trim();
            }).join('\n');
        }

        const jsMatches = response.match(/<script[^>]*>([\s\S]*?)<\/script>/gi);
        if (jsMatches) {
            result.js = jsMatches.map(match => {
                return match.replace(/<script[^>]*>([\s\S]*?)<\/script>/i, '$1').trim();
            }).join('\n');
        }

        if (!result.css && this.looksLikeCSS(response)) {
            result.css = response;
        }

        if (!result.js && this.looksLikeJS(response)) {
            result.js = response;
        }

        return result;
    }

    looksLikeCSS(text) {
        const cssPatterns = [
            /{[^}]*}/,
            /[.#][a-zA-Z][a-zA-Z0-9_-]*\s*{/,
            /:\s*[^;]+;/,
            /@media|@keyframes|@import/
        ];
        return cssPatterns.some(pattern => pattern.test(text));
    }

    looksLikeJS(text) {
        const jsPatterns = [
            /function\s*\w*\s*\(/,
            /const\s+|let\s+|var\s+/,
            /document\.|window\./,
            /addEventListener|querySelector|getElementById/,
            /console\.log|alert\(/
        ];
        return jsPatterns.some(pattern => pattern.test(text));
    }

    injectCSS(cssCode) {
        try {
            const style = document.createElement('style');
            style.textContent = cssCode;
            style.id = 'ai-injected-style-' + Date.now();
            document.head.appendChild(style);
            this.trackInjectedElement(style);
            this.updateDebugLog('CSS injected successfully', 'success');
        } catch (error) {
            this.updateDebugLog('CSS injection error: ' + error.message, 'error');
        }
    }

    injectJavaScript(jsCode) {
        try {
            const script = document.createElement('script');
            script.textContent = jsCode;
            script.id = 'ai-injected-script-' + Date.now();
            document.head.appendChild(script);
            this.trackInjectedElement(script);
            this.updateDebugLog('JavaScript injected successfully', 'success');
        } catch (error) {
            this.updateDebugLog('JavaScript injection error: ' + error.message, 'error');
        }
    }

    trackInjectedElement(element) {
        element.setAttribute('data-ai-injected', 'true');
        element.setAttribute('data-injection-time', new Date().toISOString());
    }

    applyFallbackEffect() {
        const elements = document.querySelectorAll('button, input, a');
        elements.forEach(el => {
            el.style.transition = 'all 0.3s ease';
            el.style.transform = 'scale(1.05)';
            setTimeout(() => {
                el.style.transform = 'scale(1)';
            }, 300);
        });
        this.updateDebugLog('Applied fallback effect', 'info');
    }
    targetRichTextEditors() {
        const selectors = [
            '.ProseMirror',
            '[contenteditable="true"][data-tab="10"]',
            '[data-testid="conversation-compose-box-input"]',
            'div[role="textbox"]'
        ];

        const elements = [];
        selectors.forEach(selector => {
            try {
                const found = document.querySelectorAll(selector);
                elements.push(...Array.from(found));
            } catch (error) {
                console.warn('Invalid selector:', selector);
            }
        });

        const uniqueElements = [...new Set(elements)];

        const filteredElements = uniqueElements.filter(element => {
            if (element.offsetParent === null ||
                element.style.display === 'none' ||
                element.style.visibility === 'hidden' ||
                element.style.opacity === '0') {
                return false;
            }

            if (element.disabled || element.readOnly) {
                return false;
            }

            if (element.offsetWidth < 50 || element.offsetHeight < 20) {
                return false;
            }

            if (element.tagName === 'BUTTON' || element.tagName === 'A') {
                return false;
            }

            return true;
        });

        return filteredElements;
    }

    isTextInputElement(element) {
        if (!element) return false;
        if (element.classList && element.classList.contains('ProseMirror')) return true;
        if (
            (element.getAttribute && element.getAttribute('contenteditable') === 'true' && element.getAttribute('data-tab') === '10') ||
            (element.getAttribute && element.getAttribute('data-testid') === 'conversation-compose-box-input') ||
            (element.getAttribute && element.getAttribute('role') === 'textbox')
        ) return true;
        return false;
    }
    
    parseCSSToObject(cssString) {
        const styleObject = {};

        const styleMatches = cssString.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
        if (styleMatches) {
            cssString = styleMatches.map(match => {
                return match.replace(/<style[^>]*>([\s\S]*?)<\/style>/i, '$1').trim();
            }).join('\n');
        }

        const properties = cssString.split(';');

        properties.forEach(prop => {
            const trimmed = prop.trim();
            if (trimmed && trimmed.includes(':')) {
                const colonIndex = trimmed.indexOf(':');
                const property = trimmed.substring(0, colonIndex).trim();
                const value = trimmed.substring(colonIndex + 1).trim();

                if (property && value) {
                    const camelProperty = property.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
                    styleObject[camelProperty] = value;
                }
            }
        });

        this.updateDebugLog(`Parsed CSS: ${JSON.stringify(styleObject)}`, 'info');

        return styleObject;
    }

    updateStatus(message, type = 'info') {
        const status = document.getElementById('ai-status');
        if (status) {
            status.textContent = message;
            status.className = type;
        }
    }

    updateDebugLog(message, type = 'info') {
        const debugLog = document.getElementById('debug-log');
        if (debugLog) {
            const timestamp = new Date().toLocaleTimeString();
            const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
            const logEntry = `[${timestamp}] ${prefix} ${message}\n`;
            debugLog.textContent = logEntry + debugLog.textContent;

            const lines = debugLog.textContent.split('\n');
            if (lines.length > 20) {
                debugLog.textContent = lines.slice(0, 20).join('\n');
            }
        }
    }

    clearAllEffects() {
        const injectedElements = document.querySelectorAll('[data-ai-injected="true"]');
        injectedElements.forEach(el => el.remove());

        const restoredElements = this.restoreOriginalStyles();

        const richTextElements = this.targetRichTextEditors();
        richTextElements.forEach(element => {
            if (!element.hasAttribute('data-original-styles')) {
                element.style.cssText = '';
            }
        });

        const fallbackElements = document.querySelectorAll('button, input, a');
        fallbackElements.forEach(el => {
            el.style.transition = '';
            el.style.transform = '';
        });

        const allElements = document.querySelectorAll('*');
        allElements.forEach(element => {
            if (element.style.cssText.includes('ai-') ||
                element.style.cssText.includes('transition') ||
                element.style.cssText.includes('transform')) {
                const originalStyles = element.getAttribute('data-original-styles');
                if (originalStyles) {
                    element.style.cssText = originalStyles;
                    element.removeAttribute('data-original-styles');
                } else {
                    element.style.cssText = '';
                }
            }
        });

        this.updateStatus(`All effects cleared! Restored ${restoredElements.length} elements`, 'success');
        this.updateDebugLog(`Cleared all AI effects. Restored ${restoredElements.length} elements using ProseMirror-style approach`, 'success');
    }

    minimize() {
        this.overlay.style.display = 'none';
    }

    show() {
        this.overlay.style.display = 'block';
    }

    close() {
        this.destroy();
    }

    destroy() {
        if (this.overlay && this.overlay.parentNode) {
            this.overlay.parentNode.removeChild(this.overlay);
        }
    }

    modifyElementStyles(selector, newStyles) {
        const elements = document.querySelectorAll(selector);
        const modified = [];

        elements.forEach(element => {
            if (element.hasAttribute('data-original-styles')) {
                if (!element.hasAttribute('data-modified-styles')) {
                    element.setAttribute('data-modified-styles', element.style.cssText || '');
                }

                Object.assign(element.style, newStyles);
                element.setAttribute('data-ai-modified', 'true');
                modified.push(element);
            }
        });

        return modified;
    }

    restoreOriginalStyles(elements = null) {
        const targets = elements || document.querySelectorAll('[data-original-styles]');
        const restored = [];

        targets.forEach(element => {
            const originalStyle = element.getAttribute('data-original-styles');
            if (originalStyle !== null) {
                element.style.cssText = originalStyle;
                element.removeAttribute('data-modified-styles');
                element.removeAttribute('data-ai-modified');
                restored.push(element);
            }
        });

        return restored;
    }

    applyCustomStylesToEditors(customStyles) {
        const elements = this.targetRichTextEditors();

        this.updateDebugLog(`Found ${elements.length} rich text editor elements`, 'info');
        if (elements.length > 0) {
            elements.forEach((element, index) => {
                this.updateDebugLog(`Element ${index}: ${element.tagName}.${element.className}`, 'info');
            });
        }

        const applied = [];

        elements.forEach(element => {
            if (!element.hasAttribute('data-original-styles')) {
                element.setAttribute('data-original-styles', element.style.cssText || '');
            }

            if (!element.hasAttribute('data-modified-styles')) {
                element.setAttribute('data-modified-styles', element.style.cssText || '');
            }

            Object.assign(element.style, customStyles);
            element.setAttribute('data-ai-modified', 'true');
            applied.push(element);

            this.updateDebugLog(`Applied styles to ${element.tagName}.${element.className}: ${JSON.stringify(customStyles)}`, 'info');
        });

        return applied;
    }

    getCurrentlyFocusedElement() {
        const activeElement = document.activeElement;

        if (activeElement && this.isTextInputElement(activeElement)) {
            return activeElement;
        }

        if (activeElement) {
            const textInputChild = activeElement.querySelector('input, textarea, [contenteditable]');
            if (textInputChild && this.isTextInputElement(textInputChild)) {
                return textInputChild;
            }
        }

        return null;
    }
}

(function () {
    document.addEventListener('mousedown', function (e) {
        if (window.advancedModeEnabled && window.smartInputAssistant && window.smartInputAssistant.fixedInputElement) {
            const input = window.smartInputAssistant.fixedInputElement;
            const dragHandle = document.getElementById('advanced-drag-handle');
            if (!input.contains(e.target) && (!dragHandle || !dragHandle.contains(e.target))) {
                if (dragHandle && dragHandle.parentNode) dragHandle.parentNode.removeChild(dragHandle);
                input.style.cssText = window.smartInputAssistant.originalInputStyle;
                input.removeAttribute('data-advanced-mode-fixed');
                window.smartInputAssistant.fixedInputElement = null;
                window.smartInputAssistant.originalInputStyle = null;
            }
        }
    });
})();

function advMoveChatGPTInputToTop() {
    const gptInputBar = document.querySelector('div.relative.flex.w-full.items-end.px-2\\.5.py-2\\.5');
    if (!gptInputBar) return;

    if (gptInputBar.classList.contains('focusflow-adv-floated')) return;
    
    if (!gptInputBar.hasAttribute('data-original-parent')) {
        window._focusflow_gptOriginalParent = gptInputBar.parentElement;
        window._focusflow_gptOriginalNext = gptInputBar.nextElementSibling;
    }

    document.body.prepend(gptInputBar);
    gptInputBar.classList.add('focusflow-adv-floated');

    if (!document.getElementById('focusflow-adv-floater-style-gpt')) {
        const style = document.createElement('style');
        style.id = 'focusflow-adv-floater-style-gpt';
        style.textContent = `
.focusflow-adv-floated {
  position: sticky !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  z-index: 99999 !important;
  background: rgba(255,255,255,0.92) !important;
  backdrop-filter: blur(8px) !important;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08) !important;
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  padding: 16px 0 8px 0 !important;
  margin: 0 !important;
  border-radius: 0 0 16px 16px !important;
}
body {
  margin-top: 80px !important; /* Adjust if needed */
}
    `;
        document.head.appendChild(style);
    }
}

function advRestoreChatGPTInput() {
    const gptInputBar = document.querySelector('.focusflow-adv-floated');
    if (gptInputBar && window._focusflow_gptOriginalParent) {
        if (window._focusflow_gptOriginalNext) {
            window._focusflow_gptOriginalParent.insertBefore(gptInputBar, window._focusflow_gptOriginalNext);
        } else {
            window._focusflow_gptOriginalParent.appendChild(gptInputBar);
        }
        gptInputBar.classList.remove('focusflow-adv-floated');
        document.body.style.marginTop = '';
    }
    const style = document.getElementById('focusflow-adv-floater-style-gpt');
    if (style) style.remove();
}

const smartInputAssistant = new SmartInputAssistant(); 
window.smartInputAssistant = smartInputAssistant; 