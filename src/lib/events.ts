
type Listener = () => void;

class EventBus {
    private listeners: { [key: string]: Listener[] } = {};

    subscribe(event: string, callback: Listener) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);

        // Return unsubscribe function
        return () => {
            this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        };
    }

    publish(event: string) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback());
        }
    }
}

export const eventBus = new EventBus();
export const EVENTS = {
    CREDITS_UPDATED: 'CREDITS_UPDATED',
    OPEN_FEATURES_MENU: 'OPEN_FEATURES_MENU',
    PROJECT_UPDATED: 'PROJECT_UPDATED'
};
