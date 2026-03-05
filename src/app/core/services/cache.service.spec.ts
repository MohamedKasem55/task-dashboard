import { TestBed } from '@angular/core/testing';
import { CacheService } from './cache.service';

describe('CacheService', () => {
  let service: CacheService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CacheService] });
    service = TestBed.inject(CacheService);
  });

  it('should be created', () => expect(service).toBeTruthy());

  it('should store and retrieve cached values', () => {
    service.set('/api/tasks', { data: 'test' });
    expect(service.get('/api/tasks')).toEqual({ data: 'test' });
  });

  it('should return null for non-existent keys', () => {
    expect(service.get('/api/unknown')).toBeNull();
  });

  it('should invalidate a specific key', () => {
    service.set('/api/tasks', { data: 'test' });
    service.invalidate('/api/tasks');
    expect(service.get('/api/tasks')).toBeNull();
  });

  it('should clear all cached entries', () => {
    service.set('/api/tasks', { data: 'test' });
    service.set('/api/stats', { data: 'stats' });
    service.clear();
    expect(service.get('/api/tasks')).toBeNull();
    expect(service.get('/api/stats')).toBeNull();
  });
});
