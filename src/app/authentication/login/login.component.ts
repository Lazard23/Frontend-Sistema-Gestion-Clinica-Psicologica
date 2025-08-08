import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { routes } from 'src/app/shared/routes/routes';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  public routes = routes;
  public passwordClass = false;
  public ERROR = false;
  public showOtpField = false;
  public errorMessage = '';
  public loading = false;

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    otp: new FormControl('') // Campo OTP, se activará dinámicamente
  });

  get f() {
    return this.form.controls;
  }

  constructor(public auth: AuthService, public router: Router) {}

  ngOnInit(): void {
    if (localStorage.getItem('authenticated')) {
      this.router.navigate([routes.adminDashboard]);
    }
  }

  loginFormSubmit() {
    if (this.form.invalid) return;

    this.loading = true;
    this.ERROR = false;

    if (!this.showOtpField) {
      // Primera fase: Login tradicional
      this.auth.login(this.form.value.email ?? '', this.form.value.password ?? '').subscribe({
        next: (resp: any) => {
          this.loading = false;
          if (resp?.needsOtp) {
            // Cuando necesita OTP (2FA habilitado)
            this.showOtpField = true;
            this.form
              .get('otp')
              ?.setValidators([Validators.required, Validators.pattern(/^\d{6}$/)]);
            this.form.get('otp')?.updateValueAndValidity();
          } else if (resp?.success && resp?.user) {
            // Cuando el login es exitoso sin 2FA
            if (!resp.user.is_2fa_enabled) {
              this.auth.saveLocalStorage(resp);
              this.auth.getLocalStorage();
              //this.router.navigate([routes.adminDashboard]);
              setTimeout(() => {
                document.location.reload();
              }, 50);
            }
          } else {
            this.ERROR = true;
            this.errorMessage = resp?.message || 'Credenciales inválidas.';
          }
        },
        error: (error) => {
          this.loading = false;
          this.ERROR = true;
          this.errorMessage = error?.error?.message || 'Error en el servidor.';
        }
      });
    } else {
      // Segunda fase: Verificación OTP (se mantiene igual)
      this.auth.verifyOtp(this.form.value.email ?? '', this.form.value.otp ?? '').subscribe({
        next: (resp: any) => {
          this.loading = false;
          if (resp?.success && resp?.token) {
            this.auth.saveLocalStorage(resp);
            this.auth.getLocalStorage();
            setTimeout(() => {
              document.location.reload();
            }, 50);
            //this.router.navigate([routes.adminDashboard]);
          } else {
            this.ERROR = true;
            this.errorMessage = resp?.message || 'Código OTP inválido.';
          }
        },
        error: (error) => {
          this.loading = false;
          this.ERROR = true;
          this.errorMessage = error?.error?.message || 'Error al verificar el código.';
        }
      });
    }
  }

  resendOtp() {
    if (!this.form.value.email) {
      this.ERROR = true;
      this.errorMessage = 'Debes ingresar tu correo antes de reenviar el código.';
      return;
    }

    this.loading = true;
    this.ERROR = false;

    this.auth.resendOtp(this.form.value.email ?? '').subscribe({
      next: (resp: any) => {
        this.loading = false;
        if (resp?.success) {
          this.errorMessage = 'Código reenviado correctamente. Revisa tu correo.';
          this.ERROR = false;
        } else {
          this.ERROR = true;
          this.errorMessage = resp?.message || 'No se pudo reenviar el código.';
        }
      },
      error: (error) => {
        this.loading = false;
        this.ERROR = true;
        this.errorMessage = error?.error?.message || 'Error en el servidor al reenviar el código.';
      }
    });
  }

  togglePassword() {
    this.passwordClass = !this.passwordClass;
  }
}
