import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagnation',
  templateUrl: './pagnation.component.html',
  styleUrl: './pagnation.component.scss'
})
export class PagnationComponent {
  @Input() pageSize: number;
  @Input() totalCount: number;
  // AI: the parent tells the pager which page is selected, so Reset / new category goes back to page 1.
  @Input() pageNumber: number = 1;
  @Output() pagechanged = new EventEmitter<number>();

  OnChangePage(page: number) {
    this.pagechanged.emit(page);
  }
}
