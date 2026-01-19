import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent {
  private orderService = inject(OrderService);

  // State from service
  orders = this.orderService.orders;
  isLoading = this.orderService.isLoading;
  error = this.orderService.error;

  // Local UI state
  filterStatus = signal<'Todos' | 'Pendente' | 'Processado'>('Todos');

  // Computed filtered list
  filteredOrders = computed(() => {
    const allOrders = this.orders();
    const status = this.filterStatus();
    
    if (status === 'Todos') {
      return allOrders;
    }
    return allOrders.filter(order => order.status === status);
  });

  setFilter(status: 'Todos' | 'Pendente' | 'Processado'): void {
    this.filterStatus.set(status);
  }

  toggleStatus(order: Order): void {
    const newStatus = order.status === 'Pendente' ? 'Processado' : 'Pendente';
    this.orderService.updateStatus(order._id, newStatus);
  }

  getShortId(id: string): string {
    return id ? id.slice(-6).toUpperCase() : 'N/A';
  }

  reload(): void {
    this.orderService.loadOrders();
  }
}