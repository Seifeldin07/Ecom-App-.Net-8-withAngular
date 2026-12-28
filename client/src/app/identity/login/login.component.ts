import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { IdentityService } from '../identity.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  formGroup: FormGroup;
  hide: boolean = true;
  submitting = false;

  // AI: "forgot password" is now a small inline form (was a Bootstrap modal that needed
  // a script from a CDN). It has its own validation.
  showForget = false;
  // AI: stops a second click on "Send reset link" while the first email request is running
  sendingReset = false;
  forgetEmail = new FormControl('', [Validators.required, Validators.email]);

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

  submit() {
    // AI: the button is no longer disabled when the form is invalid, so show the error messages instead
    this.formGroup.markAllAsTouched();
    if (this.formGroup.valid && !this.submitting) {
      this.submitting = true;
      this._service.login(this.formGroup.value).subscribe({
        next: () => {
          this.submitting = false;
          this._toast.success('Logged in successfully', 'Success');
          this.router.navigateByUrl('/');
        },
        error: (err) => {
          this.submitting = false;
          this._toast.error(err.error?.message ?? 'Login failed', 'Error');
        }
      });
    }
  }

  sendForgetPasswordEmail() {
    if (this.forgetEmail.invalid) {
      this.forgetEmail.markAsTouched();
      return;
    }

    this.sendingReset = true;
    this._service.forgetPassword(this.forgetEmail.value ?? '').subscribe({
      next: () => {
        this.sendingReset = false;
        this._toast.success('Password reset email sent', 'Success');
        this.forgetEmail.reset('');
        this.showForget = false;
      },
      error: (err) => {
        this.sendingReset = false;
        this._toast.error(err.error?.message ?? 'Failed to send password reset email', 'Error');
      }
    });
  }
}
