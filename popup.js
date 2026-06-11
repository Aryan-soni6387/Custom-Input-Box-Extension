document.addEventListener('DOMContentLoaded', function () {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const modeButtons = document.querySelectorAll('.mode-btn');
    const status = document.getElementById('status');

    let currentState = {
        isEnabled: true,
        currentMode: 'habit'
    };

    loadState();

    toggleSwitch.addEventListener('click', function () {
        currentState.isEnabled = !currentState.isEnabled;
        updateToggleUI();
        saveState();
    });

    modeButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const mode = this.dataset.mode;
            currentState.currentMode = mode;
            updateModeUI();
            saveState();
        });
    });

    async function loadState() {
        try {
            const response = await browser.runtime.sendMessage({ action: 'getState' });
            if (response && response.isEnabled !== undefined) {
                currentState.isEnabled = response.isEnabled;
                currentState.currentMode = response.currentMode || 'habit';
            }
            updateToggleUI();
            updateModeUI();
        } catch (error) {
            console.error('Error loading state:', error);
            showStatus('Error loading settings', 'error');
        }
    }

    function updateToggleUI() {
        if (currentState.isEnabled) {
            toggleSwitch.classList.add('active');
        } else {
            toggleSwitch.classList.remove('active');
        }
    }

    function updateModeUI() {
        modeButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.mode === currentState.currentMode) {
                btn.classList.add('active');
            }
        });
    }

    async function saveState() {
        try {
            await browser.runtime.sendMessage({
                action: 'setMode',
                mode: currentState.currentMode
            });
            await browser.runtime.sendMessage({
                action: 'setEnabled',
                isEnabled: currentState.isEnabled
            });
            showStatus('Settings saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving state:', error);
            showStatus('Error saving settings', 'error');
            await loadState();
        }
    }

    function showStatus(message, type = 'info') {
        status.textContent = message;
        status.className = `status ${type}`;
        status.style.display = 'block';
        setTimeout(() => {
            status.style.display = 'none';
        }, 3000);
    }
});