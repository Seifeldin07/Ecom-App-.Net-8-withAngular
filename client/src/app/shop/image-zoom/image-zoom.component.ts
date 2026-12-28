import { Component, ElementRef, HostListener, Inject, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { PLACEHOLDER_IMAGE } from '../../shared/utils/image-url';

// AI: our own image zoom (it replaces the ngx-image-zoom library).
//  - Mouse: hover magnifies the area under the cursor (CSS transform), leaving the box resets it.
//  - Touch: tap opens the image full screen, where you can pinch or double-tap to zoom.
// Everything here runs from user events, so nothing touches window/document while the server renders.
@Component({
  selector: 'app-image-zoom',
  templateUrl: './image-zoom.component.html',
  styleUrl: './image-zoom.component.scss'
})
export class ImageZoomComponent implements OnChanges, OnDestroy {
  @Input() src = '';
  @Input() alt = '';

  // ----- hover zoom (mouse) -----
  hovering = false;
  origin = '50% 50%';

  // ----- full screen view -----
  open = false;
  scale = 1;
  x = 0;
  y = 0;
  private readonly minScale = 1;
  private readonly maxScale = 5;
  private readonly doubleTapScale = 2.5;
  private pointers = new Map<number, { x: number; y: number }>();
  private pinchStartDistance = 0;
  private pinchStartScale = 1;
  private moved = false;
  private lastTapTime = 0;

  @ViewChild('stage') stage?: ElementRef<HTMLElement>;
  @ViewChild('closeButton') closeButton?: ElementRef<HTMLButtonElement>;

  constructor(@Inject(DOCUMENT) private document: Document) {}

  // AI: when the user clicks another thumbnail the src changes, so we reset the zoom
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src'] && !changes['src'].firstChange) {
      this.hovering = false;
      this.resetFullScreenZoom();
    }
  }

  ngOnDestroy(): void {
    this.unlockPageScroll();
  }

  // ---------- Mouse hover ----------

  onBoxMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return; // touch / pen do not hover
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const percentX = ((event.clientX - box.left) / box.width) * 100;
    const percentY = ((event.clientY - box.top) / box.height) * 100;
    // The image grows around the cursor, so the area under the mouse is the one we see.
    this.origin = `${percentX}% ${percentY}%`;
    this.hovering = true;
  }

  onBoxLeave() {
    this.hovering = false;
  }

  // A tap with a finger (not a mouse click) opens the full screen view
  onBoxClick(event: MouseEvent) {
    if ((event as PointerEvent).pointerType !== 'mouse') {
      this.openFullScreen();
    }
  }

  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = PLACEHOLDER_IMAGE;
  }

  // ---------- Full screen ----------

  openFullScreen() {
    this.resetFullScreenZoom();
    this.open = true;
    this.hovering = false;
    // stop the page behind from scrolling
    this.document.body.style.overflow = 'hidden';
    // keyboard users: move the focus to the close button
    setTimeout(() => this.closeButton?.nativeElement.focus());
  }

  closeFullScreen() {
    this.open = false;
    this.unlockPageScroll();
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.open) this.closeFullScreen();
  }

  private unlockPageScroll() {
    this.document.body.style.overflow = '';
  }

  private resetFullScreenZoom() {
    this.scale = 1;
    this.x = 0;
    this.y = 0;
    this.pointers.clear();
  }

  // ---------- Pinch, drag and double-tap inside the full screen view ----------

  onPointerDown(event: PointerEvent) {
    this.stage?.nativeElement.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.moved = false;

    if (this.pointers.size === 2) {
      this.pinchStartDistance = this.distanceBetweenPointers();
      this.pinchStartScale = this.scale;
    }
  }

  onPointerMove(event: PointerEvent) {
    const last = this.pointers.get(event.pointerId);
    if (!last) return;

    if (this.pointers.size === 2) {
      // two fingers: pinch
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const ratio = this.distanceBetweenPointers() / this.pinchStartDistance;
      this.scale = this.limit(this.pinchStartScale * ratio, this.minScale, this.maxScale);
      this.moved = true;
    } else if (this.scale > 1) {
      // one finger on a zoomed image: drag it
      this.x += event.clientX - last.x;
      this.y += event.clientY - last.y;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      this.moved = true;
    }
    this.keepImageInsideScreen();
  }

  onPointerUp(event: PointerEvent) {
    const wasOnlyPointer = this.pointers.size === 1;
    this.pointers.delete(event.pointerId);

    // a quick second tap = double tap: zoom in, or back out
    if (wasOnlyPointer && !this.moved) {
      const now = Date.now();
      if (now - this.lastTapTime < 300) {
        this.toggleDoubleTapZoom(event);
        this.lastTapTime = 0;
      } else {
        this.lastTapTime = now;
      }
    }
    this.keepImageInsideScreen();
  }

  private toggleDoubleTapZoom(event: PointerEvent) {
    if (this.scale > 1) {
      this.resetFullScreenZoom();
      return;
    }
    const stage = this.stage?.nativeElement.getBoundingClientRect();
    if (!stage) return;
    // keep the tapped point under the finger while the image grows
    const tapX = event.clientX - (stage.left + stage.width / 2);
    const tapY = event.clientY - (stage.top + stage.height / 2);
    this.scale = this.doubleTapScale;
    this.x = tapX * (1 - this.scale);
    this.y = tapY * (1 - this.scale);
  }

  private distanceBetweenPointers(): number {
    const [a, b] = [...this.pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  }

  // the image can be moved only as far as its zoomed size allows (no empty screen)
  private keepImageInsideScreen() {
    if (this.scale <= 1) {
      this.x = 0;
      this.y = 0;
      return;
    }
    const stage = this.stage?.nativeElement.getBoundingClientRect();
    if (!stage) return;
    const maxX = (stage.width * (this.scale - 1)) / 2;
    const maxY = (stage.height * (this.scale - 1)) / 2;
    this.x = this.limit(this.x, -maxX, maxX);
    this.y = this.limit(this.y, -maxY, maxY);
  }

  private limit(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }
}
