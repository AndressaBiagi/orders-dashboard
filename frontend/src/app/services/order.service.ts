import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Order, ApiResponse } from '../models/order.model';
import { tap, catchError } from 'rxjs/operators';
import { of, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // Global state for orders to sync components
  orders = signal<Order[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  constructor() {
    //console.log('OrderService inicializado. API URL:', this.apiUrl);
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    //console.log(`Tentando buscar pedidos em: ${this.apiUrl}`);
    
    this.http.get<any>(this.apiUrl)
      .pipe(
        tap(response => {
          //console.log('Resposta do backend recebida:', response);
          let data: Order[] = [];
          
          if (Array.isArray(response)) {
            data = response;
          } else if (response && Array.isArray(response.data)) {
            data = response.data;
          }

          this.orders.set(data);
          this.error.set(null);
        }),
        catchError((err: HttpErrorResponse) => {
          console.error('Erro detalhado ao carregar pedidos:', err);
          const msg = this.extractErrorMessage(err);
          this.error.set(`${msg}`);
          return of(null);
        }),
        tap(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  createOrder(orderData: any): Observable<ApiResponse<Order> | null> {
    this.isLoading.set(true);
    return this.http.post<any>(this.apiUrl, orderData)
      .pipe(
        tap(response => {
          // Robust success check - Express often returns the created object directly
          if ((response && response.success) || (response && response._id) || (response && response.customer) || (response && response.cliente)) {
            this.loadOrders(); // Refresh list automatically
          }
        }),
        catchError((err: HttpErrorResponse) => {
          console.error('Erro ao criar pedido:', err);
          const msg = this.extractErrorMessage(err);
          this.error.set(msg);
          this.isLoading.set(false);
          return of({ success: false, message: msg, data: null as any });
        }),
        tap(() => this.isLoading.set(false))
      );
  }

  updateStatus(id: string, newStatus: 'Pendente' | 'Processado'): void {
    this.isLoading.set(true);
    const url = `${this.apiUrl}/${id}/status`; // Corrigido para bater na rota correta: PATCH /:id/status
    
    this.http.patch<any>(url, { status: newStatus })
      .pipe(
        tap(response => {
           // Robust success check
          if ((response && response.success) || (response && response._id) || (response && response.status === newStatus)) {
            this.loadOrders(); 
          }
        }),
        catchError((err: HttpErrorResponse) => {
          console.error('Erro ao atualizar status:', err);
          const msg = this.extractErrorMessage(err);
          this.error.set(`Erro ao atualizar status: ${msg}`);
          return of(null);
        }),
        tap(() => this.isLoading.set(false))
      )
      .subscribe();
  }

  private extractErrorMessage(err: HttpErrorResponse): string {
    if (err.error instanceof ErrorEvent) {
      return `Erro de conexão (Client-side): ${err.error.message}`;
    }
    
    if (err.status === 0) {
      return 'Erro de Conexão (CORS ou Servidor Offline). Se você está usando HTTPS, certifique-se de que o backend também suporta HTTPS ou está acessível.';
    }

    if (err.error) {
      if (typeof err.error.error === 'string') {
        return err.error.error;
      }
      if (typeof err.error.message === 'string') {
        return err.error.message;
      }
      if (typeof err.error === 'string') {
        return err.error;
      }
      if (Array.isArray(err.error.error)) {
        return err.error.error.join(', ');
      }
    }

    return err.message || `Erro Desconhecido (${err.status})`;
  }
}