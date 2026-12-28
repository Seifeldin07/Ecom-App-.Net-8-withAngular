import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IdentityService } from '../identity.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
  fromGroup: FormGroup;
  hide: boolean = true;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private _service: IdentityService,
    private toast: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.Formvalidation();
  }

  togglePasswordVisibility() {
    this.hide = !this.hide;
  }

  Formvalidation(){
    this.fromGroup = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(6)]], 
      email: ['', [Validators.required, Validators.email]],
      DisplayName: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.pattern
        ('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$')]], 
    });
  }

  get _username(){
    return this.fromGroup.get('username');
  }
  get _email(){
    return this.fromGroup.get('email');
  }
  get _DisplayName(){
    return this.fromGroup.get('DisplayName');
  }
  get _password(){
    return this.fromGroup.get('password');
  }

  submit(){
    // AI: the button is no longer disabled when the form is invalid, so show the error messages instead
    this.fromGroup.markAllAsTouched();
    if(this.fromGroup.valid && !this.submitting){
      this.submitting = true;
      this._service.register(this.fromGroup.value).subscribe({
        next: () => {
          this.submitting = false;
          this.toast.success('Please check your email to activate your account.', 'Registration successful!');
          this.router.navigateByUrl('/account/login');
        },
        error: (err:any) => {
          this.submitting = false;
          // AI: err.error can be null when the server is down, so use ?. to avoid a crash
          this.toast.error(err.error?.message ?? 'Registration failed. Please try again.', 'Error');
        }
      });
    }
  }
}
