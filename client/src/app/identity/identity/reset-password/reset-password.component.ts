import { Component, OnInit } from '@angular/core';
import { ResetPassword } from '../../../shared/Model/ResetPassword';
import { ActivatedRoute, Router } from '@angular/router';

import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { IdentityService } from '../../identity.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  formGroup!: FormGroup;
  hide: boolean = true;
  ResetValue = new ResetPassword();

  constructor(
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
    private _service: IdentityService,
    private router: Router,
    private _toast: ToastrService
  ) { }

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => {
      this.ResetValue.email = params['email'];
      this.ResetValue.token = params['code'];
    });

    this.FormValidation();
  }

  togglePasswordVisibility() {
    this.hide = !this.hide;
  }

  FormValidation() {
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    this.formGroup = this.fb.group({
      password: ['', [Validators.required, Validators.pattern(passwordPattern)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordMismatch: true };
  }

  get password() {
    return this.formGroup.get('password');
  }

  get confirmPassword() {
    return this.formGroup.get('confirmPassword');
  }

  submit() {
    if (this.formGroup.valid) {
      this.ResetValue.password = this.password?.value;

      this._service.resetPassword(this.ResetValue).subscribe({
        next: () => {
          this._toast.success('Password reset successfully', 'Success');
          this.router.navigateByUrl('/account/login');
        },
        error: (err) => {
          this._toast.error(err.error?.message ?? 'Failed to reset password', 'Error');
        }
      });
    }
  }
}