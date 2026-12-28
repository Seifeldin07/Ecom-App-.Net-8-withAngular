import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ActiveAccount } from '../shared/Model/ActiveAccounte';
import { ResetPassword } from '../shared/Model/ResetPassword';
import { BrowserService } from '../core/servisec/browser.service';

const LOGGED_IN_KEY = 'logged_in';

@Injectable({
  providedIn: 'root'
})
export class IdentityService {
  baseUrl = environment.apiUrl;

  // AI: the real login is the HttpOnly "token" cookie, and JavaScript cannot read it.
  // So we keep only a harmless true/false flag, just to show Login or Logout in the menu.
  // The server is still the one that checks the cookie.
  private loggedIn = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.loggedIn.asObservable();

  constructor(private http: HttpClient, private browser: BrowserService) { }

  restoreLoginState() {
    this.loggedIn.next(this.browser.getItem(LOGGED_IN_KEY) === 'true');
  }

  setLoggedIn(value: boolean) {
    if (value) {
      this.browser.setItem(LOGGED_IN_KEY, 'true');
    } else {
      this.browser.removeItem(LOGGED_IN_KEY);
    }
    this.loggedIn.next(value);
  }

  register(form: any) {
    return this.http.post(this.baseUrl + 'Account/register', form);
  }

  active(param: ActiveAccount) {
    return this.http.post(this.baseUrl + 'Account/active-account', param);
  }

  login(form: any) {
    return this.http.post(this.baseUrl + 'Account/login', form, { withCredentials: true }).pipe(
      tap(() => this.setLoggedIn(true))
    );
  }

  // AI: logout asks the server to clear the cookie. responseType 'text' works for any reply body.
  logout() {
    return this.http.post(this.baseUrl + 'Account/logout', {}, { withCredentials: true, responseType: 'text' }).pipe(
      tap(() => this.setLoggedIn(false))
    );
  }

  // encodeURIComponent so a "+" in the email (name+1@gmail.com) is not turned into a space
  forgetPassword(email: string) {
    return this.http.get(
      this.baseUrl + 'Account/send-email-forget-password?email=' + encodeURIComponent(email.trim())
    );
  }

  resetPassword(model: ResetPassword) {
    return this.http.post(this.baseUrl + 'Account/reset-password', model);
  }
}
