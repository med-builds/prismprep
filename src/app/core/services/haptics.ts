import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

export type HapticStyle = 'tick' | 'tap' | 'action';

/**
 * Subtle single-pulse durations (ms) aligned with Material Design 3 tactile cues:
 * - tick: crisp detent for carousel page snaps and segmented switches
 * - tap: light confirmation for domain card taps and top-bar controls
 * - action: slightly firmer cue for primary/secondary hero CTAs and search submit
 */
export const HAPTIC_PATTERNS: Readonly<Record<HapticStyle, number>> = {
  tick: 6,
  tap: 10,
  action: 14,
};

/** Minimum spacing between haptic triggers to prevent continuous buzzing. */
export const HAPTIC_MIN_INTERVAL_MS = 40;

/** Window after a touch pointerdown during which synthetic click/change events count as touch. */
export const TOUCH_GESTURE_WINDOW_MS = 650;

export interface HapticEnvironment {
  vibrate?: (pattern: number | number[]) => boolean;
  prefersReducedMotion: boolean;
  now: number;
}

export function isTouchPointerType(pointerType: string | undefined | null): boolean {
  return pointerType === 'touch' || pointerType === 'pen';
}

/**
 * Pure helper that enforces reduced-motion, API availability, and anti-buzz throttling
 * before calling navigator.vibrate. Returns the timestamp if vibrated, otherwise null.
 */
export function triggerHapticPulse(
  style: HapticStyle,
  lastTriggeredAt: number,
  env: HapticEnvironment,
): number | null {
  if (env.prefersReducedMotion || typeof env.vibrate !== 'function') {
    return null;
  }
  if (Number.isFinite(lastTriggeredAt) && env.now - lastTriggeredAt < HAPTIC_MIN_INTERVAL_MS) {
    return null;
  }
  try {
    const accepted = env.vibrate(HAPTIC_PATTERNS[style]);
    return accepted === false ? null : env.now;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class Haptics {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private lastTriggeredAt = -Infinity;
  private lastTouchAt = -Infinity;

  /**
   * Records pointer type from a pointerdown event so subsequent click or
   * Material toggle change events know whether the interaction came from touch.
   */
  notePointer(event: PointerEvent | null | undefined): void {
    if (!this.browser || !event) return;
    if (isTouchPointerType(event.pointerType)) {
      this.lastTouchAt = Date.now();
    } else if (event.pointerType === 'mouse') {
      this.lastTouchAt = -Infinity;
    }
  }

  /** Clears recent touch state when the user switches to keyboard navigation. */
  noteKeyboard(): void {
    this.lastTouchAt = -Infinity;
  }

  /**
   * Returns true when the event originated from a touch/pen pointer or occurred
   * within the gesture window immediately following a touch pointerdown.
   */
  isTouchInteraction(event?: Event | null, windowMs = TOUCH_GESTURE_WINDOW_MS): boolean {
    if (!this.browser) return false;
    if (event && 'pointerType' in event) {
      const pointerType = (event as PointerEvent).pointerType;
      if (pointerType) {
        return isTouchPointerType(pointerType);
      }
    }
    return Date.now() - this.lastTouchAt <= windowMs;
  }

  /** Triggers a subtle haptic pulse only when the interaction came from touch. */
  pulseOnTouch(style: HapticStyle, event?: Event | null): boolean {
    if (!this.isTouchInteraction(event)) return false;
    return this.pulse(style);
  }

  /** Triggers a subtle haptic pulse directly after the caller verified a touch gesture. */
  pulse(style: HapticStyle): boolean {
    if (!this.browser) return false;
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    const vibrate = typeof nav?.vibrate === 'function' ? nav.vibrate.bind(nav) : undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    const triggeredAt = triggerHapticPulse(style, this.lastTriggeredAt, {
      vibrate,
      prefersReducedMotion,
      now: Date.now(),
    });

    if (triggeredAt === null) return false;
    this.lastTriggeredAt = triggeredAt;
    return true;
  }
}
