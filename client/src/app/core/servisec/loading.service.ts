// import { Injectable } from '@angular/core';
// import { NgxSpinnerService } from 'ngx-spinner';

// @Injectable({
//   providedIn: 'root'
// })
// export class LoadingService {
//   requestCount = 0;

//   constructor(private _service: NgxSpinnerService) { }

//   loading() {
//     this.requestCount++;
//     this._service.show(undefined, {
//       type: 'square-jelly-box',
//       size: 'medium',
//       bdColor: 'rgba(0,0,0,0.8)',
//       color: '#ffffff',
//       fullScreen: true,
//       zIndex: 99999
//     });
//   }

//   hideLoader() {
//     this.requestCount--;
//     if (this.requestCount <= 0) {
//       this.requestCount = 0;
//       this._service.hide();
//     }
//   }
// }
import { Injectable } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  requestCount = 0;

  constructor(private _service: NgxSpinnerService) { }

  loading() {
    this.requestCount++;
    this._service.show(undefined, {
      type: 'square-jelly-box',
      size: 'medium',
      bdColor: 'rgba(0,0,0,0.8)',
      color: '#ffffff',
      fullScreen: true,
      zIndex: 99999
    });
  }

  hideLoader() {
    this.requestCount--;
    if (this.requestCount <= 0) {
      this.requestCount = 0;
      this._service.hide();
    }
  }
}