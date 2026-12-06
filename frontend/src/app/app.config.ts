import { ApplicationConfig, provideBrowserGlobalErrorListeners, inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import Nora from '@primeng/themes/nora';
import { definePreset } from '@primeng/themes';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

// import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import { credentialsInterceptor } from './services/credentials-interceptor';
import { AuthService } from './services/auth.service';
import { errorInterceptor } from './services/error-interceptor';


const MyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{purple.50}',
      100: '{purple.100}',
      200: '{purple.200}',
      300: '{purple.300}',
      400: '{purple.400}',
      500: '{purple.500}',
      600: '{purple.600}',
      700: '{purple.700}',
      800: '{purple.800}',
      900: '{purple.900}',
      950: '{purple.950}'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([errorInterceptor, credentialsInterceptor]),
      // Angular automatically reads XSRF-TOKEN cookie and sends X-XSRF-TOKEN header
      withXsrfConfiguration({
        // cookieName: 'SESSIONID',
        // headerName: 'Basic',
        cookieName: 'XSRF-TOKEN',
        headerName: 'X-XSRF-TOKEN',
      })
    ),
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      return authService.loadCurrentUser();
    }),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    providePrimeNG({
      theme: {
        preset: MyPreset,
        options: {
          darkModeSelector: '.my-app-dark'
        }
      },
      license: 'eyJpZCI6ImMyODcwZTI5LTIwYzctNGVkYS1iMGM1LTU2ODMyNmY0ZDY0MSIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTIwMTQ5OTEsImV4cCI6MTgyMzU1MDk5MX0.vsI0zGV8YcyF943sm9qfdofBB3q8x6mKQlrNbQau_GJKy2XhYqMhEEU2KdPD-Nc6ztx3zHeP9yuatSbbpFXBDw'
    }),
    provideAnimationsAsync()
  ]
};
