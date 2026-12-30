import { TestBed } from '@angular/core/testing';
import {
  HAPTIC_MIN_INTERVAL_MS,
  HAPTIC_PATTERNS,
  Haptics,
  isTouchPointerType,
  triggerHapticPulse,
} from './haptics';

describe('triggerHapticPulse', () => {
  it('invokes vibrate with the configured subtle duration for each style', () => {
    const vibrate = vi.fn().mockReturnValue(true);

    expect(triggerHapticPulse('tick', -Infinity, { vibrate, prefersReducedMotion: false, now: 100 })).toBe(100);
    expect(vibrate).toHaveBeenLastCalledWith(HAPTIC_PATTERNS.tick);

    expect(triggerHapticPulse('tap', 100, { vibrate, prefersReducedMotion: false, now: 200 })).toBe(200);
    expect(vibrate).toHaveBeenLastCalledWith(HAPTIC_PATTERNS.tap);

    expect(triggerHapticPulse('action', 200, { vibrate, prefersReducedMotion: false, now: 300 })).toBe(300);
    expect(vibrate).toHaveBeenLastCalledWith(HAPTIC_PATTERNS.action);
  });

  it('skips vibration when prefers-reduced-motion is enabled or API is unavailable', () => {
    const vibrate = vi.fn().mockReturnValue(true);

    expect(triggerHapticPulse('tap', -Infinity, { vibrate, prefersReducedMotion: true, now: 100 })).toBeNull();
    expect(triggerHapticPulse('tap', -Infinity, { vibrate: undefined, prefersReducedMotion: false, now: 100 })).toBeNull();
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('throttles rapid back-to-back triggers within the minimum interval', () => {
    const vibrate = vi.fn().mockReturnValue(true);

    expect(triggerHapticPulse('tick', 100, { vibrate, prefersReducedMotion: false, now: 100 + HAPTIC_MIN_INTERVAL_MS - 1 })).toBeNull();
    expect(vibrate).not.toHaveBeenCalled();

    expect(triggerHapticPulse('tick', 100, { vibrate, prefersReducedMotion: false, now: 100 + HAPTIC_MIN_INTERVAL_MS })).toBe(140);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('handles vibrate exceptions and false return values gracefully', () => {
    const throwing = vi.fn(() => {
      throw new Error('Blocked');
    });
    const declined = vi.fn().mockReturnValue(false);

    expect(triggerHapticPulse('tap', -Infinity, { vibrate: throwing, prefersReducedMotion: false, now: 100 })).toBeNull();
    expect(triggerHapticPulse('tap', -Infinity, { vibrate: declined, prefersReducedMotion: false, now: 100 })).toBeNull();
  });
});

describe('isTouchPointerType', () => {
  it('recognizes touch and pen pointers while excluding mouse', () => {
    expect(isTouchPointerType('touch')).toBe(true);
    expect(isTouchPointerType('pen')).toBe(true);
    expect(isTouchPointerType('mouse')).toBe(false);
    expect(isTouchPointerType(undefined)).toBe(false);
  });
});

describe('Haptics service', () => {
  let service: Haptics;
  let originalVibrate: Navigator['vibrate'] | undefined;
  let originalMatchMedia: typeof window.matchMedia | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-30T15:00:00Z'));
    originalVibrate = navigator.vibrate;
    originalMatchMedia = window.matchMedia;
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue(true),
    });
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as typeof window.matchMedia;

    TestBed.configureTestingModule({});
    service = TestBed.inject(Haptics);
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: originalVibrate,
    });
    if (originalMatchMedia) {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('fires vibration on touch pointer events and ignores mouse events', () => {
    const mouseEvent = Object.assign(new Event('click'), { pointerType: 'mouse' });
    expect(service.pulseOnTouch('tap', mouseEvent)).toBe(false);
    expect(navigator.vibrate).not.toHaveBeenCalled();

    const touchEvent = Object.assign(new Event('click'), { pointerType: 'touch' });
    expect(service.pulseOnTouch('tap', touchEvent)).toBe(true);
    expect(navigator.vibrate).toHaveBeenCalledWith(HAPTIC_PATTERNS.tap);
  });

  it('tracks recent touch pointerdown for synthetic toggle events and clears on mouse or keyboard', () => {
    service.notePointer({ pointerType: 'touch' } as PointerEvent);
    expect(service.pulseOnTouch('tick')).toBe(true);
    expect(navigator.vibrate).toHaveBeenCalledWith(HAPTIC_PATTERNS.tick);

    vi.advanceTimersByTime(100);
    service.noteKeyboard();
    expect(service.pulseOnTouch('tick')).toBe(false);
    expect(navigator.vibrate).toHaveBeenCalledTimes(1);

    service.notePointer({ pointerType: 'touch' } as PointerEvent);
    service.notePointer({ pointerType: 'mouse' } as PointerEvent);
    expect(service.pulseOnTouch('tick')).toBe(false);
    expect(navigator.vibrate).toHaveBeenCalledTimes(1);
  });

  it('suppresses vibration when prefers-reduced-motion is active', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as typeof window.matchMedia;
    const touchEvent = Object.assign(new Event('click'), { pointerType: 'touch' });

    expect(service.pulseOnTouch('action', touchEvent)).toBe(false);
    expect(navigator.vibrate).not.toHaveBeenCalled();
  });
});
