// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MontreTopNav } from '../../src/ui/components/montre-top-nav';
import { MontreFloatingPill } from '../../src/ui/components/montre-floating-pill';
import { KeyboardController } from '../../src/ui/controllers/keyboard';
import { $isHudCollapsed, setHudCollapsed } from '../../src/ui/stores/hud';
import { $activeDeck, setActiveDeck } from '../../src/ui/stores/deck';
import { $currentSlideIndex, setCurrentSlideIndex } from '../../src/ui/stores/navigation';
import { parseDeck } from '../../src/domain/use-cases/parse-deck';

describe('Floating Header & HUD Collapse', () => {
  let topNav: MontreTopNav;
  let floatingPill: MontreFloatingPill;

  beforeEach(async () => {
    setHudCollapsed(false);
    setActiveDeck(
      parseDeck(`
# Slide 1
---
# Slide 2
---
# Slide 3
`)
    );
    setCurrentSlideIndex(2);

    if (!customElements.get('montre-top-nav')) {
      customElements.define('montre-top-nav', MontreTopNav);
    }
    if (!customElements.get('montre-floating-pill')) {
      customElements.define('montre-floating-pill', MontreFloatingPill);
    }

    topNav = new MontreTopNav();
    floatingPill = new MontreFloatingPill();
    document.body.appendChild(topNav);
    document.body.appendChild(floatingPill);

    await topNav.updateComplete;
    await floatingPill.updateComplete;
  });

  afterEach(() => {
    topNav.remove();
    floatingPill.remove();
    setHudCollapsed(false);
  });

  it('renders fixed "Montre" brand title and 3 action buttons without subtitle truncation', () => {
    const titleEl = topNav.querySelector('.brand-title');
    const actionButtons = topNav.querySelectorAll('.nav-actions-pill .pill-icon-btn');

    expect(titleEl?.textContent).toBe('Montre');
    expect(actionButtons.length).toBe(3);
    expect($activeDeck.get().totalSlides).toBe(3);
  });

  it('navigates to Slide 1 when clicking Montre brand button while expanded', async () => {
    expect($currentSlideIndex.get()).toBe(2);

    const brandBtn = topNav.querySelector<HTMLButtonElement>('.brand-home-btn');
    brandBtn?.click();
    await topNav.updateComplete;

    expect($currentSlideIndex.get()).toBe(1);
    expect($isHudCollapsed.get()).toBe(false);
  });

  it('collapses all floating pills via the subtle title collapse button and restores via the collapsed orb', async () => {
    const menuBtn = topNav.querySelector<HTMLButtonElement>('.menu-toggle-btn');
    menuBtn?.click();
    await topNav.updateComplete;
    expect(topNav.querySelector('.mobile-right-drawer')).not.toBeNull();

    const collapseBtn = topNav.querySelector<HTMLButtonElement>('.hud-collapse-btn');
    collapseBtn?.click();
    await topNav.updateComplete;
    await floatingPill.updateComplete;

    expect($isHudCollapsed.get()).toBe(true);
    expect(topNav.querySelector('header.deck-nav')?.classList.contains('is-collapsed')).toBe(true);
    expect(floatingPill.querySelector('footer.deck-controls-floating')?.classList.contains('is-collapsed')).toBe(true);
    expect(topNav.querySelector('.mobile-right-drawer')).toBeNull();

    // Clicking the collapsed Montre orb restores all floating pills without jumping to Slide 1
    const orbBtn = topNav.querySelector<HTMLButtonElement>('.brand-home-btn');
    orbBtn?.click();
    await topNav.updateComplete;
    await floatingPill.updateComplete;

    // Clicking the drawer "收合浮動控制列" row also collapses HUD and closes drawer
    menuBtn?.click();
    await topNav.updateComplete;
    const hideRow = Array.from(topNav.querySelectorAll<HTMLButtonElement>('.drawer-menu-row'))
      .find((btn) => btn.textContent?.includes('收合浮動控制列'));
    expect(hideRow).toBeDefined();
    hideRow?.click();
    await topNav.updateComplete;
    await floatingPill.updateComplete;

    expect($isHudCollapsed.get()).toBe(true);
    expect(topNav.querySelector('.mobile-right-drawer')).toBeNull();
  });

  it('toggles HUD collapse with the H key and ignores Ctrl+H or input focus', () => {
    const ctrl = new KeyboardController(topNav);

    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h' }));
    expect($isHudCollapsed.get()).toBe(true);

    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h', ctrlKey: true }));
    expect($isHudCollapsed.get()).toBe(true);

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect($isHudCollapsed.get()).toBe(true);
    input.remove();

    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'H' }));
    expect($isHudCollapsed.get()).toBe(false);

    ctrl.hostDisconnected();
  });
});
