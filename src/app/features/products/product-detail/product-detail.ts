import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);

  product: Product | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = parseInt(idParam, 10);
      this.productService.getProductById(id).subscribe({
        next: (res) => {
          this.product = res;
          this.isLoading = false;
        },
        error: () => {
          this.errorMessage = 'Failed to load product details.';
          this.isLoading = false;
        }
      });
    } else {
      this.errorMessage = 'Invalid product ID.';
      this.isLoading = false;
    }
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
