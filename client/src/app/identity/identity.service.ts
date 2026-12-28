import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { ActiveAccount } from '../shared/Model/ActiveAccounte';
import { ResetPassword } from '../shared/Model/ResetPassword';

@Injectable({
  providedIn: 'root'
})
export class IdentityService {
  baseUrl = environment.baseUrl;
  constructor(private http: HttpClient) { }

  register(form: any) {
    return this.http.post(this.baseUrl + 'Account/register', form);
  }

  active(param: ActiveAccount) {
    return this.http.post(this.baseUrl + 'Account/active-account', param);
  }

  login(form: any) {
    return this.http.post(this.baseUrl + 'Account/login', form, { withCredentials: true });
  }

  // CHANGED: encodeURIComponent عشان علامة + في الإيميل (name+1@gmail.com) ما تتحولش لمسافة
  forgetPassword(email: string) {
    return this.http.get(
      this.baseUrl + 'Account/send-email-forget-password?email=' + encodeURIComponent(email.trim())
    );
  }

  resetPassword(model: ResetPassword) {
    return this.http.post(this.baseUrl + 'Account/reset-password', model);
  }
}