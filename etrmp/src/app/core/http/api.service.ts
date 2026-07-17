import { Injectable } from '@angular/core';
import { BaseService } from './base.service';

@Injectable({ providedIn: 'root' })
export class ApiService extends BaseService {
  getUsers() {
    return this.get<any[]>('/users');
  }

  getPosts() {
    return this.get<any[]>('/posts');
  }

  createPost(payload: unknown) {
    return this.post<any>('/posts', payload);
  }

  updatePost(id: number, payload: unknown) {
    return this.put<any>(`/posts/${id}`, payload);
  }

  deletePost(id: number) {
    return this.delete<any>(`/posts/${id}`);
  }
}
