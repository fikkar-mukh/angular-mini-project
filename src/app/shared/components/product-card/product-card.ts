import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../core/services/product';

@Component({
  selector: 'app-product-card',
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  @Input({ required: true }) product!: Product;
  @Output() view = new EventEmitter<number>();
  @Output() edit = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  onView(): void {
    this.view.emit(this.product.id);
  }

  onEdit(): void {
    this.edit.emit(this.product.id);
  }

  onDelete(): void {
    if (confirm(`Are you sure you want to delete ${this.product.title}?`)) {
      this.delete.emit(this.product.id);
    }
  }
}
