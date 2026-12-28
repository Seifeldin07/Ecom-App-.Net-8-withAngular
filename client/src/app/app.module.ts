// import { NgModule } from '@angular/core';
// import { BrowserModule } from '@angular/platform-browser';
// import { provideAnimations } from '@angular/platform-browser/animations';
// import { AppRoutingModule } from './app-routing.module';
// import { AppComponent } from './app.component';
// import { CoreModule } from './core/core.module';
// import { SharedModule } from './shared/shared.module';
// import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
// import { HomeModule } from './home/home.module';
// import { NgxSpinnerModule } from 'ngx-spinner';
// import { ToastrModule } from 'ngx-toastr';
// import { LoaderInterceptor } from './core/Interceptor/loader.interceptor';

// @NgModule({
//   declarations: [
//     AppComponent
//   ],
//   imports: [
//     BrowserModule,
//     AppRoutingModule,
//     CoreModule,
//     SharedModule,
//     HomeModule,
//     NgxSpinnerModule,
//     ToastrModule.forRoot({
//       closeButton:true,
//       positionClass:'toast-bottom-right',
//       countDuplicates:true,
//       timeOut:1500,
//       progressBar:true
//     }),
//   ],
//   providers: [
//     provideAnimations(),
//     provideHttpClient(withInterceptorsFromDi()),
//     { provide: HTTP_INTERCEPTORS, useClass: LoaderInterceptor, multi: true },
//   ],
//   bootstrap: [AppComponent]
// })
// export class AppModule { }
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HomeModule } from './home/home.module';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ToastrModule } from 'ngx-toastr';
import { LoaderInterceptor } from './core/Interceptor/loader.interceptor';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CoreModule,
    SharedModule,
    HomeModule,
    NgxSpinnerModule,
    ToastrModule.forRoot({
      closeButton: true,
      positionClass: 'toast-top-right',
      countDuplicates: true,
      timeOut: 1500,
      progressBar: true
    }),
  ],
  providers: [
    provideAnimationsAsync(), // استخدام النسخة الأنسب للـ SSR
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: LoaderInterceptor, multi: true },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }