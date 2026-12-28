import { Component, EventEmitter, Input, input, Output, output } from '@angular/core';

@Component({
  selector: 'app-pagnation',
  templateUrl: './pagnation.component.html',
  styleUrl: './pagnation.component.scss'
})
export class PagnationComponent {
@Input() pageSize:number
@Input() totalCount:number
@Output() pagechanged = new EventEmitter()
OnChangePage(ev:any){
  this.pagechanged.emit(ev)
}
}
