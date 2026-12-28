import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { IdentityService } from '../identity.service';

declare const bootstrap: any; // Bootstrap محمّل كـ global من index.html

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  formGroup: FormGroup;
  hide: boolean = true;
  emailModel: string = '';

  constructor(
    private fb: FormBuilder,
    private _service: IdentityService,
    private router: Router,
    private _toast: ToastrService
  ) {}

  ngOnInit(): void {
    this.Formvalidation();
  }

  togglePasswordVisibility() {
    this.hide = !this.hide;
  }

  Formvalidation() {
    this.formGroup = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  get _email() {
    return this.formGroup.get('email');
  }
  get _password() {
    return this.formGroup.get('password');
  }

  // فتح الـ modal برمجياً
  openForgetModal() {
    const el = document.getElementById('exampleModal');
    if (el) {
      bootstrap.Modal.getOrCreateInstance(el).show();
    }
  }

  // CHANGED: قفل الـ modal بعد نجاح الإرسال
  closeForgetModal() {
    const el = document.getElementById('exampleModal');
    if (el) {
      bootstrap.Modal.getOrCreateInstance(el).hide();
    }
  }

  submit() {
    if (this.formGroup.valid) {
      this._service.login(this.formGroup.value).subscribe({
        next: () => {
          this._toast.success('Logged in successfully', 'Success');
          this.router.navigateByUrl('/');
        },
        error: (err) => {
          this._toast.error(err.error?.message ?? 'Login failed', 'Error');
        }
      });
    }
  }

  sendForgetPasswordEmail() {
    const email = this.emailModel?.trim();

    if (email) {
      this._service.forgetPassword(email).subscribe({
        next: () => {
          this._toast.success('Password reset email sent', 'Success');
          this.emailModel = '';
          this.closeForgetModal();
        },
        error: (err) => {
          this._toast.error(err.error?.message ?? 'Failed to send password reset email', 'Error');
        }
      });
    } else {
      this._toast.error('Please enter your email', 'Error');
    }
  }
}