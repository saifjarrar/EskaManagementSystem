import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

type Ripple = { x: number; y: number; startedAt: number };

@Component({
  selector: 'app-glyph-background',
  standalone: true,
  template: '<canvas #surface aria-hidden="true"></canvas>',
  styleUrl: './glyph-background.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlyphBackgroundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('surface', { static: true })
  private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private context: CanvasRenderingContext2D | null = null;
  private resizeObserver?: ResizeObserver;
  private animationFrame = 0;
  private lastFrame = 0;
  private reducedMotion = false;
  private pointer = { x: -1, y: -1, movedAt: 0 };
  private readonly ripples: Ripple[] = [];
  private readonly glyphs = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = 0;
      return;
    }
    this.draw(performance.now());
    this.startAnimation();
  };

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    const canvas = this.canvasRef.nativeElement;
    this.context = canvas.getContext('2d', { alpha: true });
    if (!this.context) return;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.zone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.host.nativeElement);
      document.addEventListener('visibilitychange', this.onVisibilityChange);
      document.addEventListener('pointermove', this.onPointerMove, { passive: true });
      document.addEventListener('pointerdown', this.onPointerDown, { passive: true });
    });

    this.resize();
    this.draw(performance.now());
    this.startAnimation();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('pointerdown', this.onPointerDown);
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.context || this.reducedMotion) return;
    const rect = this.host.nativeElement.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      this.pointer.x = -1;
      this.pointer.y = -1;
      return;
    }

    this.pointer = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      movedAt: performance.now(),
    };
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.context || this.reducedMotion || event.button !== 0) return;
    const rect = this.host.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

    this.ripples.push({ x, y, startedAt: performance.now() });
    if (this.ripples.length > 4) this.ripples.shift();
  };

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = this.host.nativeElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    this.context?.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw(performance.now());
  }

  private startAnimation(): void {
    if (this.reducedMotion || document.hidden || this.animationFrame) return;
    this.animationFrame = requestAnimationFrame(this.animate);
  }

  private readonly animate = (time: number): void => {
    this.animationFrame = 0;
    if (document.hidden || this.reducedMotion) return;

    if (time - this.lastFrame >= 50) {
      this.lastFrame = time;
      this.draw(time);
    }
    this.animationFrame = requestAnimationFrame(this.animate);
  };

  private draw(time: number): void {
    const context = this.context;
    const canvas = this.canvasRef.nativeElement;
    if (!context) return;

    const width = canvas.width / Math.min(window.devicePixelRatio || 1, 1.5);
    const height = canvas.height / Math.min(window.devicePixelRatio || 1, 1.5);
    context.clearRect(0, 0, width, height);

    const stepX = width < 600 ? 25 : 21;
    const stepY = width < 600 ? 29 : 25;
    const seconds = time / 1000;
    const pointerAge = Math.max(0, time - this.pointer.movedAt);
    const pointerStrength = this.pointer.x >= 0 ? Math.exp(-pointerAge / 850) : 0;

    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '10px ui-monospace, SFMono-Regular, Consolas, monospace';

    for (let y = stepY / 2, row = 0; y < height; y += stepY, row++) {
      for (let x = stepX / 2, column = 0; x < width; x += stepX, column++) {
        const wave = Math.sin(x * 0.009 + y * 0.006 + seconds * 0.24);
        const cloud = Math.sin(x * 0.004 - seconds * 0.12) *
          Math.cos(y * 0.006 + seconds * 0.1);
        const distance = this.pointer.x < 0
          ? 1000
          : Math.hypot(x - this.pointer.x, y - this.pointer.y);
        const hover = pointerStrength * Math.exp(-(distance * distance) / 19000);
        const intensity = Math.max(0, 0.5 + wave * 0.22 + cloud * 0.28);
        const alpha = 0.035 + intensity * 0.055 + hover * 0.12;
        const seed = Math.abs(Math.sin(row * 127.1 + column * 311.7) * 43758.5453);
        const glyph = this.glyphs[Math.floor((seed % 1) * this.glyphs.length)] ?? '0';

        context.fillStyle = hover > 0.08
          ? `rgba(37, 99, 235, ${Math.min(alpha + hover * 0.12, 0.22)})`
          : `rgba(30, 64, 115, ${alpha})`;
        context.fillText(glyph, x, y);
      }
    }

    this.drawRipples(context, time);
  }

  private drawRipples(context: CanvasRenderingContext2D, time: number): void {
    for (let index = this.ripples.length - 1; index >= 0; index--) {
      const ripple = this.ripples[index];
      if (!ripple) continue;
      const age = (time - ripple.startedAt) / 1000;
      if (age >= 1.35) {
        this.ripples.splice(index, 1);
        continue;
      }

      const radius = 18 + age * 145;
      const alpha = (1 - age / 1.35) * 0.24;
      context.beginPath();
      context.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
      context.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
      context.lineWidth = 1.2;
      context.stroke();
    }
  }
}
