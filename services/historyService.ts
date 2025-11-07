
import { HistoryItem } from '../types';

const HISTORY_KEY = 'styloStudioAI_history';
const MAX_HISTORY_ITEMS = 10;

/**
 * Retrieves the creation history from localStorage.
 * @returns {HistoryItem[]} An array of history items.
 */
export const getHistory = (): HistoryItem[] => {
    try {
        const historyJson = localStorage.getItem(HISTORY_KEY);
        return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
        console.error("Failed to parse history from localStorage", error);
        // If parsing fails, clear the corrupted data to prevent future errors.
        localStorage.removeItem(HISTORY_KEY);
        return [];
    }
};

/**
 * Adds a new item to the history, ensuring the list doesn't exceed the max size.
 * @param {HistoryItem} item The new history item to add.
 */
export const addHistoryItem = (item: HistoryItem): void => {
    const history = getHistory();
    // Add the new item to the front and slice to maintain the size limit.
    const newHistory = [item, ...history].slice(0, MAX_HISTORY_ITEMS);
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
        // Dispatch a custom event to let the UI know that the history has been updated.
        window.dispatchEvent(new CustomEvent('historyUpdated'));
    } catch (error) {
        console.error("Failed to save history to localStorage", error);
    }
};

/**
 * Clears all items from the creation history in localStorage.
 */
export const clearHistory = (): void => {
    try {
        localStorage.removeItem(HISTORY_KEY);
        window.dispatchEvent(new CustomEvent('historyUpdated'));
    } catch (error) {
        console.error("Failed to clear history from localStorage", error);
    }
};
