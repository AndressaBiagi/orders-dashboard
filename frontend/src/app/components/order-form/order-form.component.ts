import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators, AbstractControl } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order-form.component.html',
  styleUrls: ['./order-form.component.css']
})
export class OrderFormComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private orderService = inject(OrderService);

  orderForm: FormGroup;
  successMessage = signal<string>('');
  errorMessage = signal<string>('');
  isSubmitting = signal<boolean>(false);

  // Computed total
  calculatedTotal = signal<number>(0);

  constructor() {
    this.orderForm = this.fb.group({
      customer: ['', [Validators.required, Validators.minLength(3)]],
      items: this.fb.array([], [Validators.required])
    });

    // Initialize with one item
    this.addItem();

    // Track form changes to update total
    this.orderForm.valueChanges.subscribe(val => {
      this.calculateTotal();
    });
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  // Helper for template to avoid complex expressions
  getControl(index: number, field: string): AbstractControl | null {
    return this.items.at(index).get(field);
  }

  addItem(): void {
    const itemGroup = this.fb.group({
      product: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1), Validators.pattern('^[0-9]*$')]],
      unitPrice: [0.01, [Validators.required, Validators.min(0.01)]]
    });
    this.items.push(itemGroup);
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
  }

  calculateTotal(): void {
    const itemsVal = this.items.value;
    let total = 0;
    if (Array.isArray(itemsVal)) {
      itemsVal.forEach(item => {
        const qty = Number(item.quantity) || 0;
        const price = Number(item.unitPrice) || 0;
        total += qty * price;
      });
    }
    this.calculatedTotal.set(total);
  }

  onSubmit(): void {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const formValue = this.orderForm.value;
    
    // Map Frontend Form to Backend Schema
    // Backend expects: { customer, items: [{ product, quantity, unitPrice }] }
    const payloadItems = formValue.items.map((item: any) => ({
      product: item.product,
      quantity: parseInt(String(item.quantity), 10), // Ensure Integer
      unitPrice: parseFloat(String(item.unitPrice))  // Ensure Float
    }));

    const payload = {
      customer: formValue.customer,
      items: payloadItems
    };

    this.orderService.createOrder(payload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        // Accept response if it has success flag OR if it looks like an order object (has _id)
        if ((res && res.success) || (res && (res as any)._id)) {
          this.successMessage.set('Pedido criado com sucesso!');
          this.resetForm();
          // Hide success message after 3 seconds
          setTimeout(() => this.successMessage.set(''), 4200);
        } else {
             // Fallback success check
             if (res && res.message) {
               this.errorMessage.set(res.message);
             } else {
               this.successMessage.set('Pedido criado!');
               this.resetForm();
               setTimeout(() => this.successMessage.set(''), 4200);
             }
        }
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err && err.message) {
             this.errorMessage.set(err.message);
        }
      }
    });
  }

  resetForm(): void {
    this.orderForm.reset();
    this.items.clear();
    this.addItem();
    this.calculatedTotal.set(0);
  }

  isValid(controlName: string): boolean {
    const control = this.orderForm.get(controlName);
    return control ? (control.invalid && control.touched) : false;
  }
  
  isItemValid(index: number, field: string): boolean {
    const control = this.getControl(index, field);
    return control ? (control.invalid && control.touched) : false;
  }
}