import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'redalmacen.follows.v1';

async function readSet(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeSet(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export const followsService = {
  async isFollowing(merchantId: string): Promise<boolean> {
    const set = await readSet();
    return set.includes(merchantId);
  },

  async toggle(merchantId: string): Promise<boolean> {
    const set = await readSet();
    const idx = set.indexOf(merchantId);
    if (idx >= 0) {
      await writeSet(set.filter((id) => id !== merchantId));
      return false;
    }
    await writeSet([...set, merchantId]);
    return true;
  },
};
