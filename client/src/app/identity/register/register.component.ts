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
    if(this.fromGroup.valid){
      this._service.register(this.fromGroup.value).subscribe({
        next: (value) => {
          console.log(value);
          this.toast.success("Registration successful!", "Please check your email for confirmation.".toUpperCase());
          this.router.navigateByUrl('/account/login');
        },
        error: (err:any) => {
          console.log(err);
          this.toast.error(err.error.message, 'error'.toUpperCase());
        }
      });
    }
  }
}