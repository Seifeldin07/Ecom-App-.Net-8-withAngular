import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { ActiveAccount } from '../../shared/Model/ActiveAccounte';
import { IdentityService } from '../identity.service';

@Component({
  selector: 'app-active',
  templateUrl: './active.component.html',
  styleUrl: './active.component.scss'
})
export class ActiveComponent implements OnInit {
  activeParam = new ActiveAccount();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private _service: IdentityService,
    private _toast: ToastrService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    // CHANGED: التفعيل يتنفذ في المتصفح بس (مش على سيرفر الـ SSR)
    if (!isPlatformBrowser(this.platformId)) return;

    // CHANGED: take(1) عشان النداء يحصل مرة واحدة بس
    this.route.queryParams.pipe(take(1)).subscribe((params) => {
      this.activeParam.email = params['email'];
      this.activeParam.token = params['token'] || params['code'];

      if (this.activeParam.email && this.activeParam.token) {
        this._service.active(this.activeParam).subscribe({
          next: () => {
            this._toast.success('Account activated successfully', 'Success');
            this.router.navigateByUrl('/account/login');
          },
          error: (err) => {
            console.log(err);
            this._toast.error('Account activation failed', 'Error');
          }
        });
      } else {
        console.log('Email or Token is missing in URL parameters.');
      }
    });
  }
}