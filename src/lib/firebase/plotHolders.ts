import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { requireDb } from './client';

/**
 * PLOT-HOLDERS - who a reserved or booked plot is held for.
 * One document per project: plotHolders/{projectId} = { plots: { "12": {...} } }.
 * Admin-only: firestore.rules has a plotHolders rule that lets nobody else
 * read or write it, and nothing here is ever shown on the public website.
 */
export interface PlotHolder {
  name: string;
  phone?: string;
  note?: string;
  /** ISO date of the last change to this entry */
  updatedAt?: string;
}
export type PlotHolders = Record<string, PlotHolder>;

const COLLECTION = 'plotHolders';

export async function getPlotHolders(projectId: string): Promise<PlotHolders> {
  const snap = await getDoc(doc(requireDb(), COLLECTION, projectId));
  if (!snap.exists()) return {};
  const plots = snap.data().plots;
  return plots && typeof plots === 'object' ? (plots as PlotHolders) : {};
}

export async function savePlotHolders(projectId: string, plots: PlotHolders) {
  await setDoc(doc(requireDb(), COLLECTION, projectId), {
    projectId,
    plots,
    updatedAt: serverTimestamp(),
  });
}
