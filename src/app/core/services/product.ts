import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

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

  // State management to hold products since DummyJSON doesn't actually save mutations
  private productsSubject = new BehaviorSubject<Product[]>([]);
  products$ = this.productsSubject.asObservable();
  
  private totalSubject = new BehaviorSubject<number>(0);
  total$ = this.totalSubject.asObservable();

  getProducts(limit: number = 20, skip: number = 0): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.baseUrl}?limit=${limit}&skip=${skip}`).pipe(
      tap(response => {
        const currentProducts = this.productsSubject.value;
        const newProducts = response.products;
        
        // Keep local manual additions (DummyJSON gives newly posted items ID > 100 or a specific ID, let's just keep items that don't exist in the network fetch to prevent overwriting)
        const localOnly = currentProducts.filter(p => !newProducts.find(np => np.id === p.id));
        this.productsSubject.next([...localOnly, ...newProducts]);
        this.totalSubject.next(response.total + localOnly.length);
      })
    );
  }

  searchProducts(query: string): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.baseUrl}/search?q=${query}`).pipe(
      tap(response => {
        this.productsSubject.next(response.products);
        this.totalSubject.next(response.total);
      })
    );
  }

  getProductById(id: number): Observable<Product> {
    const currentProducts = this.productsSubject.value;
    const localProduct = currentProducts.find(p => p.id === id);
    if (localProduct) {
      return of(localProduct);
    }
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  addProduct(product: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/add`, product).pipe(
      tap(newProduct => {
        // Ensure the ID is uniquely high so it doesn't get overwritten by real API data
        newProduct.id = Math.floor(Math.random() * 10000) + 1000;
        const currentProducts = this.productsSubject.value;
        this.productsSubject.next([newProduct, ...currentProducts]);
        this.totalSubject.next(this.totalSubject.value + 1);
      })
    );
  }

  updateProduct(id: number, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, product).pipe(
      catchError(() => of({ id, ...product } as Product)),
      tap(updatedProduct => {
        const currentProducts = this.productsSubject.value;
        const index = currentProducts.findIndex(p => p.id === id);
        if (index !== -1) {
          const updatedArray = [...currentProducts];
          updatedArray[index] = { ...updatedArray[index], ...updatedProduct };
          this.productsSubject.next(updatedArray);
        }
      })
    );
  }

  deleteProduct(id: number): Observable<{ isDeleted: boolean, deletedOn: string }> {
    return this.http.delete<{ isDeleted: boolean, deletedOn: string }>(`${this.baseUrl}/${id}`).pipe(
      catchError(() => of({ isDeleted: true, deletedOn: new Date().toISOString() })),
      tap(() => {
        const currentProducts = this.productsSubject.value;
        this.productsSubject.next(currentProducts.filter(p => p.id !== id));
        this.totalSubject.next(Math.max(0, this.totalSubject.value - 1));
      })
    );
  }
}
