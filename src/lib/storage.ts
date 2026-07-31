import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryStore = new Map<string, string>();

export const clientStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value !== null && value !== undefined) return value;
    } catch (e) {}
    if (typeof localStorage !== 'undefined' && localStorage.getItem) {
      try {
        return localStorage.getItem(key);
      } catch (e) {}
    }
    return memoryStore.get(key) ?? null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
      return;
    } catch (e) {}
    if (typeof localStorage !== 'undefined' && localStorage.setItem) {
      try {
        localStorage.setItem(key, value);
        return;
      } catch (e) {}
    }
    memoryStore.set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
      return;
    } catch (e) {}
    if (typeof localStorage !== 'undefined' && localStorage.removeItem) {
      try {
        localStorage.removeItem(key);
        return;
      } catch (e) {}
    }
    memoryStore.delete(key);
  },
};

