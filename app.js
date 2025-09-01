// Voice Assistant Demo App
class VoiceAssistantApp {
    constructor() {
        this.isListening = false;
        this.isProcessing = false;
        this.currentCommandIndex = 0;
        
        // Voice commands data
        this.voiceCommands = [
            {"text": "What's the weather like today?", "intent": "weather_query", "confidence": 0.95, "response": "Today's weather is sunny with a high of 75°F and partly cloudy skies."},
            {"text": "Set a timer for 10 minutes", "intent": "set_timer", "confidence": 0.92, "response": "Timer set for 10 minutes. I'll notify you when it's done."},
            {"text": "Play some relaxing music", "intent": "music_control", "confidence": 0.88, "response": "Playing relaxing ambient music from your favorites playlist."},
            {"text": "Remind me to call mom at 3 PM", "intent": "set_reminder", "confidence": 0.94, "response": "Reminder set: Call mom at 3:00 PM today."},
            {"text": "What's my schedule for tomorrow?", "intent": "calendar_query", "confidence": 0.91, "response": "Tomorrow you have a team meeting at 9 AM and lunch with Sarah at 12:30 PM."},
            {"text": "Turn on the living room lights", "intent": "smart_home", "confidence": 0.89, "response": "Turning on the living room lights. Done!"},
            {"text": "Calculate 15% tip on $42.50", "intent": "calculation", "confidence": 0.87, "response": "15% tip on $42.50 is $6.38. Total amount would be $48.88."}
        ];

        // Performance metrics
        this.metrics = {
            wakeWordLatency: 45,
            asrLatency: 180,
            nluLatency: 35,
            ttsLatency: 250,
            totalLatency: 510,
            memoryUsage: 320,
            cpuUsage: 65,
            batteryImpact: 8.5
        };

        this.initializeApp();
    }

    initializeApp() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupApp();
            });
        } else {
            this.setupApp();
        }
    }

    setupApp() {
        this.bindEvents();
        this.createParticleBackground();
        this.updateMetrics();
        this.resetInterface();
        console.log('Voice Assistant App initialized');
    }

    resetInterface() {
        // Reset all interface elements to initial state
        const transcriptText = document.getElementById('transcriptText');
        const intentLabel = document.getElementById('intentLabel');
        const confidenceScore = document.getElementById('confidenceScore');
        const responseText = document.getElementById('responseText');
        
        if (transcriptText) transcriptText.textContent = 'Click the microphone to start...';
        if (intentLabel) intentLabel.textContent = '-';
        if (confidenceScore) confidenceScore.textContent = '0%';
        if (responseText) responseText.textContent = '';
    }

    bindEvents() {
        // Microphone button
        const micButton = document.getElementById('micButton');
        if (micButton) {
            // Remove any existing listeners
            micButton.replaceWith(micButton.cloneNode(true));
            const newMicButton = document.getElementById('micButton');
            newMicButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.toggleListening();
            });
        }

        // Settings panel
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsPanel = document.getElementById('settingsPanel');
        const closeSettings = document.getElementById('closeSettings');
        
        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.openSettings();
            });
        }
        
        if (closeSettings) {
            closeSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeSettings();
            });
        }
        
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('change', (e) => this.toggleTheme(e.target.checked));
        }

        // Wake word selection
        const wakeWordSelect = document.getElementById('wakeWordSelect');
        if (wakeWordSelect) {
            wakeWordSelect.addEventListener('change', (e) => this.updateWakeWord(e.target.value));
        }

        // Language selection
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => this.updateLanguage(e.target.value));
        }

        // Sensitivity slider
        const sensitivitySlider = document.getElementById('sensitivitySlider');
        if (sensitivitySlider) {
            sensitivitySlider.addEventListener('input', (e) => this.updateSensitivity(e.target.value));
        }

        // Close settings when clicking outside
        document.addEventListener('click', (e) => {
            if (settingsPanel && !settingsPanel.contains(e.target) && 
                settingsBtn && !settingsBtn.contains(e.target)) {
                this.closeSettings();
            }
        });
    }

    async toggleListening() {
        console.log('Toggle listening called, isProcessing:', this.isProcessing, 'isListening:', this.isListening);
        
        if (this.isProcessing) {
            console.log('Already processing, ignoring click');
            return;
        }

        const micButton = document.getElementById('micButton');
        const statusText = document.getElementById('statusText');
        const wakeformContainer = document.getElementById('waveformContainer');
        const waveform = wakeformContainer ? wakeformContainer.querySelector('.waveform') : null;

        if (!this.isListening) {
            console.log('Starting to listen...');
            // Start listening
            this.isListening = true;
            
            if (micButton) micButton.classList.add('active');
            if (statusText) statusText.textContent = 'Listening...';
            document.body.classList.add('status-listening');
            
            // Show and animate waveform
            if (wakeformContainer) wakeformContainer.classList.add('active');
            if (waveform) waveform.classList.add('animating');

            // Clear previous content
            this.clearPreviousResults();

            // Simulate listening duration (2-4 seconds)
            setTimeout(() => {
                if (this.isListening) {
                    console.log('Listening timeout reached, processing command...');
                    this.processVoiceCommand();
                }
            }, 2000 + Math.random() * 2000);
        } else {
            console.log('Stopping listening...');
            // Stop listening
            this.stopListening();
        }
    }

    clearPreviousResults() {
        const transcriptText = document.getElementById('transcriptText');
        const intentLabel = document.getElementById('intentLabel');
        const confidenceScore = document.getElementById('confidenceScore');
        const responseText = document.getElementById('responseText');
        
        if (transcriptText) transcriptText.textContent = '';
        if (intentLabel) intentLabel.textContent = '-';
        if (confidenceScore) confidenceScore.textContent = '0%';
        if (responseText) responseText.textContent = '';
    }

    stopListening() {
        console.log('Stopping listening...');
        this.isListening = false;
        const micButton = document.getElementById('micButton');
        const waveformContainer = document.getElementById('waveformContainer');
        const waveform = waveformContainer ? waveformContainer.querySelector('.waveform') : null;

        if (micButton) micButton.classList.remove('active');
        if (waveformContainer) waveformContainer.classList.remove('active');
        if (waveform) waveform.classList.remove('animating');
        document.body.classList.remove('status-listening');
    }

    async processVoiceCommand() {
        console.log('Processing voice command...');
        this.isProcessing = true;
        this.stopListening();

        const statusText = document.getElementById('statusText');
        const micButton = document.getElementById('micButton');
        
        // Processing state
        if (micButton) micButton.classList.add('processing');
        if (statusText) statusText.textContent = 'Processing...';
        document.body.classList.add('status-processing');

        // Get current command
        const command = this.voiceCommands[this.currentCommandIndex];
        this.currentCommandIndex = (this.currentCommandIndex + 1) % this.voiceCommands.length;

        try {
            console.log('Simulating ASR for:', command.text);
            // Simulate ASR (Speech Recognition)
            await this.simulateASR(command.text);
            
            console.log('Simulating NLU for:', command.intent);
            // Simulate NLU (Natural Language Understanding)
            await this.simulateNLU(command.intent, command.confidence);
            
            console.log('Simulating TTS for:', command.response);
            // Simulate TTS (Text-to-Speech) Response
            await this.simulateTTS(command.response);

            // Update performance metrics
            this.updateMetricsWithVariation();

        } catch (error) {
            console.error('Error processing voice command:', error);
            if (statusText) statusText.textContent = 'Error processing command';
        } finally {
            // Reset to ready state
            setTimeout(() => {
                if (micButton) micButton.classList.remove('processing');
                if (statusText) statusText.textContent = 'Ready to listen';
                document.body.classList.remove('status-processing', 'status-speaking');
                this.isProcessing = false;
                console.log('Voice processing complete');
            }, 1000);
        }
    }

    async simulateASR(text) {
        console.log('Starting ASR simulation for:', text);
        const transcriptText = document.getElementById('transcriptText');
        if (!transcriptText) return;
        
        transcriptText.classList.add('typing');
        
        return new Promise((resolve) => {
            let displayText = '';
            let charIndex = 0;
            
            const typeInterval = setInterval(() => {
                if (charIndex < text.length) {
                    displayText += text[charIndex];
                    transcriptText.textContent = displayText;
                    charIndex++;
                } else {
                    transcriptText.classList.remove('typing');
                    clearInterval(typeInterval);
                    console.log('ASR simulation complete');
                    resolve();
                }
            }, 50); // Simulate typing speed
        });
    }

    async simulateNLU(intent, confidence) {
        console.log('Starting NLU simulation for:', intent, confidence);
        const intentLabel = document.getElementById('intentLabel');
        const confidenceScore = document.getElementById('confidenceScore');
        const intentContainer = document.getElementById('intentContainer');
        
        return new Promise((resolve) => {
            setTimeout(() => {
                if (intentLabel) intentLabel.textContent = intent.replace('_', ' ').toUpperCase();
                if (confidenceScore) confidenceScore.textContent = `${Math.round(confidence * 100)}%`;
                if (intentContainer) {
                    intentContainer.classList.add('loading');
                    setTimeout(() => {
                        intentContainer.classList.remove('loading');
                    }, 300);
                }
                console.log('NLU simulation complete');
                resolve();
            }, 200);
        });
    }

    async simulateTTS(responseText) {
        console.log('Starting TTS simulation for:', responseText);
        const statusText = document.getElementById('statusText');
        const responseTextElement = document.getElementById('responseText');
        
        if (statusText) statusText.textContent = 'Speaking...';
        document.body.classList.remove('status-processing');
        document.body.classList.add('status-speaking');
        
        return new Promise((resolve) => {
            if (!responseTextElement) {
                resolve();
                return;
            }
            
            let displayText = '';
            let charIndex = 0;
            
            const typeInterval = setInterval(() => {
                if (charIndex < responseText.length) {
                    displayText += responseText[charIndex];
                    responseTextElement.textContent = displayText;
                    charIndex++;
                } else {
                    clearInterval(typeInterval);
                    console.log('TTS simulation complete');
                    resolve();
                }
            }, 30); // Faster typing for response
        });
    }

    updateMetricsWithVariation() {
        // Add some realistic variation to metrics
        const variation = () => Math.random() * 0.2 - 0.1; // ±10% variation
        
        const wakeWordLatency = Math.max(30, Math.round(this.metrics.wakeWordLatency * (1 + variation())));
        const asrLatency = Math.max(120, Math.round(this.metrics.asrLatency * (1 + variation())));
        const nluLatency = Math.max(20, Math.round(this.metrics.nluLatency * (1 + variation())));
        const ttsLatency = Math.max(200, Math.round(this.metrics.ttsLatency * (1 + variation())));
        const memoryUsage = Math.max(280, Math.round(this.metrics.memoryUsage * (1 + variation())));
        const cpuUsage = Math.max(45, Math.min(85, Math.round(this.metrics.cpuUsage * (1 + variation()))));

        const elements = {
            'wakeWordLatency': `${wakeWordLatency}ms`,
            'asrLatency': `${asrLatency}ms`,
            'nluLatency': `${nluLatency}ms`,
            'ttsLatency': `${ttsLatency}ms`,
            'memoryUsage': `${memoryUsage}MB`,
            'cpuUsage': `${cpuUsage}%`
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
    }

    updateMetrics() {
        const elements = {
            'wakeWordLatency': `${this.metrics.wakeWordLatency}ms`,
            'asrLatency': `${this.metrics.asrLatency}ms`,
            'nluLatency': `${this.metrics.nluLatency}ms`,
            'ttsLatency': `${this.metrics.ttsLatency}ms`,
            'memoryUsage': `${this.metrics.memoryUsage}MB`,
            'cpuUsage': `${this.metrics.cpuUsage}%`
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
    }

    openSettings() {
        console.log('Opening settings panel');
        const settingsPanel = document.getElementById('settingsPanel');
        if (settingsPanel) {
            settingsPanel.classList.remove('hidden');
            settingsPanel.classList.add('visible');
        }
    }

    closeSettings() {
        console.log('Closing settings panel');
        const settingsPanel = document.getElementById('settingsPanel');
        if (settingsPanel) {
            settingsPanel.classList.remove('visible');
            settingsPanel.classList.add('hidden');
        }
    }

    toggleTheme(isDark) {
        console.log('Toggling theme to:', isDark ? 'dark' : 'light');
        if (isDark) {
            document.documentElement.setAttribute('data-color-scheme', 'dark');
        } else {
            document.documentElement.setAttribute('data-color-scheme', 'light');
        }
    }

    updateWakeWord(wakeWord) {
        console.log('Updating wake word to:', wakeWord);
        const wakeWordDisplay = document.getElementById('wakeWordDisplay');
        if (wakeWordDisplay) {
            wakeWordDisplay.textContent = `Say "${wakeWord}" to start`;
            
            // Add a subtle animation to show the change
            wakeWordDisplay.style.transform = 'scale(1.05)';
            setTimeout(() => {
                wakeWordDisplay.style.transform = 'scale(1)';
            }, 200);
        }
    }

    updateLanguage(language) {
        console.log(`Language updated to: ${language}`);
        const statusText = document.getElementById('statusText');
        if (statusText && !this.isProcessing && !this.isListening) {
            const originalText = statusText.textContent;
            statusText.textContent = `Language: ${language}`;
            setTimeout(() => {
                statusText.textContent = originalText;
            }, 1500);
        }
    }

    updateSensitivity(value) {
        console.log(`Sensitivity updated to: ${value}`);
        // In a real app, this would adjust the wake-word detection sensitivity
    }

    createParticleBackground() {
        const particleBackground = document.getElementById('particleBackground');
        if (!particleBackground) return;
        
        const numberOfParticles = 15; // Reduced for performance

        for (let i = 0; i < numberOfParticles; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // Random size
            const size = Math.random() * 3 + 2;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            // Random position
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            
            // Random animation duration
            particle.style.animationDuration = `${Math.random() * 4 + 4}s`;
            particle.style.animationDelay = `${Math.random() * 4}s`;
            
            particleBackground.appendChild(particle);
        }
    }

    // Simulate periodic updates
    startPeriodicUpdates() {
        setInterval(() => {
            if (!this.isListening && !this.isProcessing) {
                // Simulate small metric variations
                this.updateMetricsWithVariation();
            }
        }, 8000); // Update every 8 seconds
    }
}

// Global app instance
let voiceAssistantApp;

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Voice Assistant App...');
    voiceAssistantApp = new VoiceAssistantApp();
    
    // Start periodic updates after a delay
    setTimeout(() => {
        voiceAssistantApp.startPeriodicUpdates();
        console.log('Voice Assistant Demo Ready!');
        console.log('Click the microphone button to simulate voice commands.');
    }, 1000);
});

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
    // Space bar to toggle listening (when not in input field)
    if (event.code === 'Space' && !event.target.matches('input, textarea, select')) {
        event.preventDefault();
        if (voiceAssistantApp && !voiceAssistantApp.isProcessing) {
            voiceAssistantApp.toggleListening();
        }
    }
    
    // Escape to close settings
    if (event.code === 'Escape') {
        if (voiceAssistantApp) {
            voiceAssistantApp.closeSettings();
        }
    }
});