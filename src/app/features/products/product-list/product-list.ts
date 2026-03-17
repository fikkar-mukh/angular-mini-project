import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ProductService, Product } from '../../../core/services/product';
import { ProductCard } from '../../../shared/components/product-card/product-card';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, ReactiveFormsModule, ProductCard],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private router = inject(Router);

  products$ = this.productService.products$;
  isLoading = true;
  searchControl = new FormControl('');

  ngOnInit(): void {
    this.loadProducts();

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(query => {
      this.isLoading = true;
      if (query && query.trim() !== '') {
        this.productService.searchProducts(query).subscribe(res => {
          this.isLoading = false;
        });
      } else {
        this.loadProducts();
      }
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts().subscribe(() => {
      this.isLoading = false;
    });
  }

  onViewProduct(id: number): void {
    this.router.navigate(['/products', id]);
  }

  onEditProduct(id: number): void {
    this.router.navigate(['/products/edit', id]);
  }

  onDeleteProduct(id: number): void {
    this.productService.deleteProduct(id).subscribe();
  }

  onAddProduct(): void {
    this.router.navigate(['/products/add']);
  }
}
