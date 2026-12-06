// Configura os serviços globais utilizados pela aplicação Angular.
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Disponibiliza o HttpClient para conversar com a API do backend.
    provideHttpClient()
  ]
};
