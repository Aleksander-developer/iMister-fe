// src/app/pages/board/board.page.ts
import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { fabric } from 'fabric';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-board',
  templateUrl: './board.page.html',
  styleUrls: ['./board.page.scss']
})
export class BoardPage implements AfterViewInit {
  @ViewChild('boardCanvas') canvasEl!: ElementRef<HTMLCanvasElement>;
  canvas!: fabric.Canvas;
  drawing = false;

  constructor(private api: ApiService) {}

  ngAfterViewInit() {
    this.canvas = new fabric.Canvas(this.canvasEl.nativeElement, {
      backgroundColor: '#fff'
    });
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const el = this.canvasEl.nativeElement.parentElement!;
    this.canvas.setWidth(el.clientWidth);
    this.canvas.setHeight(el.clientHeight);
    this.canvas.renderAll();
  }

  addText() {
    const text = new fabric.IText('Testo', { left: 50, top: 50, fontSize: 24 });
    this.canvas.add(text);
  }

  toggleDraw() {
    this.drawing = !this.drawing;
    this.canvas.isDrawingMode = this.drawing;
  }

  async saveWorkout() {
    const body = {
      title: 'Allenamento ' + new Date().toLocaleDateString(),
      canvas: this.canvas.toJSON(),
      thumbnailDataUrl: this.canvas.toDataURL({ multiplier: 2 })
    };
    await this.api.createWorkout(body);
  }
}

