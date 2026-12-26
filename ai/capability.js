'use strict';

/**
 * Chrome Built-in AI capability detection.
 * Uses the Prompt API (the LanguageModel global), which replaced
 * window.ai.languageModel. https://developer.chrome.com/docs/ai/prompt-api
 * All AI processing is local to the browser. No external APIs. No keys.
 */
(function () {
    const ns = (window.ChromeAI = window.ChromeAI || {});

    // availability() and create() must be given the same options.
    const MODEL_OPTIONS = {
        expectedInputs: [{ type: 'text', languages: ['en'] }],
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
    };

    /**
     * Reports the state of the browser's model. Never starts a download.
     * @returns {Promise<'unavailable'|'downloadable'|'downloading'|'available'>}
     */
    ns.getModelState = async function getModelState() {
        if (!('LanguageModel' in window)) return 'unavailable';
        try {
            return await window.LanguageModel.availability(MODEL_OPTIONS);
        } catch {
            return 'unavailable';
        }
    };

    /**
     * Called with the percentage downloaded. The UI replaces this.
     * @param {number} percent
     */
    ns.onDownloadProgress = function () {};

    /**
     * Creates a new AI language model session. If the model is not on the
     * device yet, this downloads it, so only call it from a user action.
     * @param {string} systemPrompt
     * @returns {Promise<object>} session
     */
    ns.createSession = async function createSession(systemPrompt) {
        return window.LanguageModel.create({
            ...MODEL_OPTIONS,
            initialPrompts: [{ role: 'system', content: systemPrompt }],
            monitor(monitor) {
                monitor.addEventListener('downloadprogress', function (event) {
                    ns.onDownloadProgress(Math.round(event.loaded * 100));
                });
            },
        });
    };
}());
