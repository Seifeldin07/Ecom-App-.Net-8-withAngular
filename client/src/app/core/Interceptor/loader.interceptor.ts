import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { LoadingService } from '../servisec/loading.service';

@Injectable()
export class LoaderInterceptor implements HttpInterceptor {
  constructor(private _service: LoadingService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    this._service.loading();
    // AI: removed delay(1000). It made every request wait one extra second on purpose.
    return next.handle(request).pipe(
      finalize(() => {
        this._service.hideLoader();
      })
    );
  }
}
