import { makeActivity } from './Activity.js';

// Vite finds every file in ./modules/ automatically
const files = import.meta.glob('./modules/*.js', { eager: true });

const registry = new Map();

export function register(def) {
    const activity = makeActivity(def);
    registry.set(activity.id, activity);
    return activity;
}

Object.values(files).forEach(m => register(m.default));

export const listActivities = () => [...registry.values()];

export const getActivity = id => registry.get(id);