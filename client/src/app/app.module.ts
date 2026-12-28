import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { HomeModule } from './home/home.module';
import { ToastrModule } from 'ngx-toastr';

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
    ToastrModule.forRoot({
      closeButton: true,
      // AI: bottom-right (the CSS in styles.scss moves it to bottom-center on phones).
      // 1.5 s was too short to read an error, so it is 3.5 s now.
      positionClass: 'toast-bottom-right',
      countDuplicates: true,
      timeOut: 3500,
      progressBar: true
    }),
  ],
  providers: [
    provideAnimationsAsync(),
    // AI: hydration = the browser re-uses the HTML made by the SSR server instead of drawing the page twice.
    provideClientHydration(),
    // AI: withFetch() is the recommended HTTP mode for SSR (Angular warned about it in the console).
    // AI: the full-screen black spinner is removed. Each page now shows its own skeleton / loading state.
    provideHttpClient(withFetch()),
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
