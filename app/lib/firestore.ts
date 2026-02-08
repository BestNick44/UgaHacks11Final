"use client";

import { db } from '../firebase';
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  Timestamp
} from 'firebase/firestore';

export interface HistoryItem {
  id?: string;
  term: string;
  category: string;
  result: string;
  timestamp: Timestamp;
  userId: string;
}

/**
 * Save a search to Firestore
 */
export async function saveSearchHistory(
  userId: string,
  term: string,
  category: string,
  result: string
): Promise<void> {
  if (!db) {
    console.warn('Firestore is not initialized');
    return;
  }

  try {
    await addDoc(collection(db, 'searchHistory'), {
      userId,
      term,
      category,
      result,
      timestamp: Timestamp.now(),
    });
    console.log('History saved successfully');
  } catch (error) {
    console.error("Error saving history:", error);
    throw error;
  }
}

/**
 * Load user's search history from Firestore
 */
export async function loadSearchHistory(userId: string): Promise<HistoryItem[]> {
  if (!db) {
    console.warn('Firestore is not initialized');
    return [];
  }

  try {
    const q = query(
      collection(db, 'searchHistory'),
      where('userId', '==', userId)
      // Temporarily removed orderBy to avoid index requirement
      // Will be sorted client-side instead
    );

    const querySnapshot = await getDocs(q);
    const items = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as HistoryItem));

    // Sort client-side by timestamp (newest first)
    items.sort((a, b) => {
      const aTime = a.timestamp?.toMillis() || 0;
      const bTime = b.timestamp?.toMillis() || 0;
      return bTime - aTime;
    });

    console.log(`Loaded ${items.length} history items`);
    return items;
  } catch (error) {
    console.error("Error loading history:", error);
    return [];
  }
}

/**
 * Clear all history for a user
 */
export async function clearUserHistory(userId: string): Promise<void> {
  if (!db) {
    console.warn('Firestore is not initialized');
    return;
  }

  try {
    const q = query(
      collection(db, 'searchHistory'),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    const deletePromises = querySnapshot.docs.map(document =>
      deleteDoc(doc(db!, 'searchHistory', document.id))
    );

    await Promise.all(deletePromises);
    console.log('History cleared successfully');
  } catch (error) {
    console.error("Error clearing history:", error);
    throw error;
  }
}
