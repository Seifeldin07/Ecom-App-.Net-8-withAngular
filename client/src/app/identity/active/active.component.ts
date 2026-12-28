import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { ActiveAccount } from '../../shared/Model/ActiveAccounte';
import { IdentityService } from '../identity.service';
import { BrowserService } from '../../core/servisec/browser.service';

@Component({
  selector: 'app-active',
  templateUrl: './active.component.html',
  styleUrl: './active.component.scss'
})
export class ActiveComponent implements OnInit {
  activeParam = new ActiveAccount();

  // AI: the page shows what is happening (it only said "active works!" before)
  status: 'loading' | 'success' | 'error' | 'invalid' = 'loading';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private _service: IdentityService,
    private _toast: ToastrService,
    private browser: BrowserService
  ) {}

  ngOnInit(): void {
    // The activation runs in the browser only (not on the SSR server).
    if (!this.browser.isBrowser) return;

    // take(1) so the activation request is sent only once
    this.route.queryParams.pipe(take(1)).subscribe((params) => {
      this.activeParam.email = params['email'];
      // the email link sends the value in the "code" query param
      this.activeParam.token = params['code'] || params['token'];

      if (!this.activeParam.email || !this.activeParam.token) {
        this.status = 'invalid';
        return;
      }

      this._service.active(this.activeParam).subscribe({
        next: () => {
          this.status = 'success';
          this._toast.success('Account activated successfully', 'Success');
          this.router.navigateByUrl('/account/login');
        },
        error: () => {
          this.status = 'error';
          this._toast.error('Account activation failed', 'Error');
        }
      });
    });
  }
}
