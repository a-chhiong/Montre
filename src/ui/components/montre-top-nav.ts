import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { StoreController } from '../controllers/store';
import { $activeDeck, setActiveDeck } from '../stores/deck';
import { $currentSlideIndex, setCurrentSlideIndex } from '../stores/navigation';
import { $themeMode, toggleThemeMode } from '../stores/theme';
import { $projectorZoom, cycleProjectorZoom } from '../stores/zoom';
import { $isFullscreen, toggleFullscreen } from '../stores/fullscreen';
import { $isHudCollapsed, setHudCollapsed } from '../stores/hud';
import { openShareModal } from '../stores/share';
import { slideRepository } from '../../data/slide-repository';

@customElement('montre-top-nav')
export class MontreTopNav extends LitElement {
  public deckCtrl = new StoreController(this, $activeDeck);
  public navCtrl = new StoreController(this, $currentSlideIndex);
  public themeCtrl = new StoreController(this, $themeMode);
  public zoomCtrl = new StoreController(this, $projectorZoom);
  public fullscreenCtrl = new StoreController(this, $isFullscreen);
  public hudCtrl = new StoreController(this, $isHudCollapsed);

  @state() private isMobileMenuOpen = false;

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.isMobileMenuOpen) {
      this.isMobileMenuOpen = false;
    }
  };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.onKeyDown);
  }

  createRenderRoot() {
    return this;
  }

  private onOpenFileClick() {
    this.isMobileMenuOpen = false;
    const fileInput = this.querySelector<HTMLInputElement>('#file-input');
    fileInput?.click();
  }

  private async onFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      try {
        const deck = await slideRepository.loadFromFile(file);
        setActiveDeck(deck);
        setCurrentSlideIndex(1);
      } catch (err) {
        console.error('[Montre] Failed to load file:', err);
      }
    }
  }

  private onDownloadTemplate() {
    this.isMobileMenuOpen = false;
    const deck = this.deckCtrl.value;
    const content = deck.rawSource && deck.rawSource.trim() ? deck.rawSource : '';

    if (content) {
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'montre-presentation.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      const a = document.createElement('a');
      a.href = './template.md';
      a.download = 'montre-template.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  private onBrandClick() {
    if (this.hudCtrl.value) {
      setHudCollapsed(false);
    } else {
      setCurrentSlideIndex(1);
    }
  }

  private onCollapseHud() {
    this.isMobileMenuOpen = false;
    setHudCollapsed(true);
  }

  private onHideHudFromDrawer() {
    this.isMobileMenuOpen = false;
    setHudCollapsed(true);
  }

  render() {
    const deck = this.deckCtrl.value;
    const isDark = this.themeCtrl.value === 'dark';
    const zoom = this.zoomCtrl.value;
    const isFullscreen = this.fullscreenCtrl.value;
    const isCollapsed = this.hudCtrl.value;

    return html`
      <header class="deck-nav ${isCollapsed ? 'is-collapsed' : ''}">
        <div class="floating-pill nav-brand-pill">
          <button
            type="button"
            class="brand-home-btn"
            @click=${this.onBrandClick}
            title="${isCollapsed ? '展開浮動控制列 (H)' : `${deck.title || 'Montre'} — 回到第 1 頁`}"
            aria-label="${isCollapsed ? '展開浮動控制列' : 'Montre — 回到第 1 頁'}"
            aria-expanded="${String(!isCollapsed)}"
          >
            <svg
              class="brand-logo-svg"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="2" y="3" width="20" height="13" rx="2.5" stroke="currentColor" stroke-width="2" />
              <path d="M6 7H12" stroke="var(--accent-green)" stroke-width="2" stroke-linecap="round" />
              <path d="M6 10.5H16" stroke="var(--text-muted)" stroke-width="1.5" stroke-linecap="round" />
              <path d="M8 20L10 16H14L16 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="17" cy="7" r="1.2" fill="var(--accent-green)" />
            </svg>
            <span class="brand-title">Montre</span>
          </button>

          <button
            type="button"
            class="hud-collapse-btn"
            @click=${this.onCollapseHud}
            title="收合所有浮動控制列 (H)"
            aria-label="收合所有浮動控制列"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <input
          type="file"
          id="file-input"
          style="display: none;"
          accept=".md,.markdown,text/markdown,text/plain"
          @change=${this.onFileChange}
        />

        <!-- Unified Compact Floating Actions across all viewports -->
        <div class="floating-pill nav-actions-pill">
          <button
            type="button"
            class="pill-icon-btn highlight-btn"
            @click=${openShareModal}
            title="離線分享此簡報 (產生 #data/ 網址)"
            aria-label="分享簡報"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            class="pill-icon-btn"
            @click=${toggleFullscreen}
            title="${isFullscreen ? '退出全螢幕 (F)' : '全螢幕放映 (F)'}"
            aria-label="${isFullscreen ? '退出全螢幕' : '全螢幕放映'}"
          >
            ${isFullscreen
              ? html`
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                `
              : html`
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                `}
          </button>

          <button
            type="button"
            class="pill-icon-btn menu-toggle-btn ${this.isMobileMenuOpen ? 'active' : ''}"
            @click=${() => { this.isMobileMenuOpen = !this.isMobileMenuOpen; }}
            title="功能選單"
            aria-label="功能選單"
          >
            ${this.isMobileMenuOpen
              ? html`
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                `
              : html`
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />
                  </svg>
                `}
          </button>
        </div>
      </header>

      <!-- Slide-Over Drawer -->
      ${this.isMobileMenuOpen
        ? html`
            <div class="mobile-drawer-backdrop" @click=${() => { this.isMobileMenuOpen = false; }}>
              <div class="mobile-right-drawer" @click=${(e: Event) => e.stopPropagation()}>
                <div class="drawer-header">
                  <div class="drawer-title-row">
                    <span class="drawer-brand-icon">📽️</span>
                    <span class="drawer-title">功能選單</span>
                  </div>
                  <button class="drawer-close-btn" @click=${() => { this.isMobileMenuOpen = false; }} aria-label="關閉 (Close)">✕</button>
                </div>

                <div class="drawer-content">
                  <div class="drawer-section-label">外觀風格</div>
                  <div class="drawer-menu-group">
                    <button class="drawer-menu-row" @click=${toggleThemeMode}>
                      <div class="row-left">
                        <span class="row-icon">${isDark ? '🌙' : '☀️'}</span>
                        <span class="row-label">切換主題模式</span>
                      </div>
                      <div class="row-right">
                        <kbd class="row-shortcut">T</kbd>
                        <span class="row-badge">${isDark ? '深色' : '淺色'}</span>
                      </div>
                    </button>
                  </div>

                  <div class="drawer-section-label">簡報管理</div>
                  <div class="drawer-menu-group">
                    <button class="drawer-menu-row" @click=${this.onOpenFileClick}>
                      <div class="row-left">
                        <span class="row-icon">📂</span>
                        <span class="row-label">開啟 Markdown 檔案</span>
                      </div>
                      <span class="row-badge">本機</span>
                    </button>

                    <button class="drawer-menu-row" @click=${this.onDownloadTemplate}>
                      <div class="row-left">
                        <span class="row-icon">📥</span>
                        <span class="row-label">下載簡報原始檔</span>
                      </div>
                      <span class="row-badge">.md</span>
                    </button>
                  </div>

                  <div class="drawer-section-label">放映設定</div>
                  <div class="drawer-menu-group">
                    <button class="drawer-menu-row" @click=${cycleProjectorZoom}>
                      <div class="row-left">
                        <span class="row-icon">🔍</span>
                        <span class="row-label">視窗縮放比例</span>
                      </div>
                      <div class="row-right">
                        <kbd class="row-shortcut">Z</kbd>
                        <span class="row-badge accent">${zoom}%</span>
                      </div>
                    </button>

                    <button class="drawer-menu-row" @click=${toggleFullscreen}>
                      <div class="row-left">
                        <span class="row-icon">${isFullscreen ? '🗗' : '⛶'}</span>
                        <span class="row-label">${isFullscreen ? '退出全螢幕放映' : '進入全螢幕放映'}</span>
                      </div>
                      <div class="row-right">
                        <kbd class="row-shortcut">F</kbd>
                        <span class="row-badge">${isFullscreen ? '放映中' : '視窗'}</span>
                      </div>
                    </button>

                    <button class="drawer-menu-row" @click=${this.onHideHudFromDrawer}>
                      <div class="row-left">
                        <span class="row-icon">🫥</span>
                        <span class="row-label">收合浮動控制列</span>
                      </div>
                      <div class="row-right">
                        <kbd class="row-shortcut">H</kbd>
                        <span class="row-badge">純淨畫面</span>
                      </div>
                    </button>
                  </div>
                </div>

                <div class="drawer-footer">
                  <div class="drawer-footer-tip">
                    <span>💡 左右箭頭 / 空白鍵 翻頁</span>
                  </div>
                  <div class="drawer-version-chip">Montre v1.0.0</div>
                </div>
              </div>
            </div>
          `
        : ''}
    `;
  }
}
