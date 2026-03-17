import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface ProductResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

@Injectable({
  providedIn: 'root'
})

// API Service
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = 'https://dummyjson.com/products';

  getProducts(limit: number = 20, skip: number = 0): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.baseUrl}?limit=${limit}&skip=${skip}`);
  }

  searchProducts(query: string): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.baseUrl}/search?q=${query}`);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  addProduct(product: Partial<Product>): Observable<Product> {
    console.log('addddd', product)
    return this.http.post<Product>(`${this.baseUrl}/add`, product);
  }

  updateProduct(id: number, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, product);
  }

  deleteProduct(id: number): Observable<{ isDeleted: boolean, deletedOn: string }> {
    return this.http.delete<{ isDeleted: boolean, deletedOn: string }>(`${this.baseUrl}/${id}`);
  }
}
