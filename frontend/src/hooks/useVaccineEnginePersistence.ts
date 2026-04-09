'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import type { ScheduleEntry, SavedStateEntry } from './useVaccineEngine';
import { VACCINE_NODES } from '@/data/vaccine-nodes';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');

export function useVaccineEnginePersistence(
  registrationId: string | null,
  token: string | null
) {
  const [savedStates, setSavedStates] = useState<Record<string, SavedStateEntry> | null>(null);
  const tokenRef = useRef(token);
  tokenRef.current = token;

  // Fetch saved states on mount — sets state so engine re-inits with hydrated data
  useEffect(() => {
    if (!registrationId || !token) return;
    let cancelled = false;

    fetch(`${API_BASE}/vaccine-engine/${registrationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        const entries = json.data ?? [];
        const map: Record<string, SavedStateEntry> = {};
        entries.forEach((entry: any) => {
          map[entry.vaccineId] = {
            status: entry.status,
            given_date: entry.givenDate ?? null,
            scheduled_date: entry.scheduledDate,
            is_auto_administered: entry.isAutoAdministered ?? false,
            rescheduled_reason: entry.rescheduledReason ?? null,
          };
        });
        setSavedStates(map);
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [registrationId, token]);

  /** Persist a single vaccine entry after an mv() action */
  const persistEntry = useCallback(async (
    nodeId: string,
    entry: ScheduleEntry,
  ) => {
    if (!registrationId || !tokenRef.current) return;
    try {
      await fetch(`${API_BASE}/vaccine-engine/${registrationId}/state/${nodeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenRef.current}`,
        },
        body: JSON.stringify({
          status: entry.status,
          scheduledDate: entry.scheduled_date.toISOString(),
          originalDueDate: entry.original_due_date.toISOString(),
          givenDate: entry.given_date?.toISOString() ?? null,
          isAutoAdministered: entry.is_auto_administered,
          rescheduledReason: entry.rescheduled_reason ?? null,
        }),
      });
    } catch { /* silently fail */ }
  }, [registrationId]);

  /** Bulk-save the entire schedule */
  const persistAll = useCallback(async (schedule: Record<string, ScheduleEntry>) => {
    if (!registrationId || !tokenRef.current) return;
    const entries = VACCINE_NODES.map((v) => {
      const entry = schedule[v.id];
      if (!entry) return null;
      return {
        vaccineId: v.id,
        status: entry.status,
        scheduledDate: entry.scheduled_date.toISOString(),
        originalDueDate: entry.original_due_date.toISOString(),
        givenDate: entry.given_date?.toISOString() ?? null,
        isAutoAdministered: entry.is_auto_administered,
        rescheduledReason: entry.rescheduled_reason ?? null,
      };
    }).filter(Boolean);

    if (!entries.length) return;
    try {
      await fetch(`${API_BASE}/vaccine-engine/${registrationId}/sync`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenRef.current}`,
        },
        body: JSON.stringify({ entries }),
      });
    } catch { /* silently fail */ }
  }, [registrationId]);

  return { savedStates, persistEntry, persistAll };
}
