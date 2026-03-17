import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product';

@Component({
  selector: 'app-product-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  productForm!: FormGroup;
  isEditMode = false;
  productId: number | null = null;
  isLoading = false;
  isSaving = false;
  errorMessage = '';

  ngOnInit(): void {
    this.initForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    
    if (idParam) {
      this.isEditMode = true;
      this.productId = parseInt(idParam, 10);
      this.loadProduct(this.productId);
    }
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      title: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
      stock: [0, [Validators.required, Validators.min(0)]],
      thumbnail: ['https://dummyjson.com/image/i/products/1/thumbnail.jpg', Validators.required]
    });
  }

  private loadProduct(id: number): void {
    this.isLoading = true;
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        this.productForm.patchValue({
          title: product.title,
          price: product.price,
          category: product.category,
          description: product.description,
          stock: product.stock,
          thumbnail: product.thumbnail
        });
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load product for editing.';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) return;

    this.isSaving = true;
    this.errorMessage = '';

    const formData = this.productForm.value;

    const request = this.isEditMode && this.productId
      ? this.productService.updateProduct(this.productId, formData)
      : this.productService.addProduct(formData);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/products'], {
          state: {
            newData: formData
          }
        });
      },
      error: () => {
        this.errorMessage = 'Failed to save the product. Please try again.';
        this.isSaving = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
