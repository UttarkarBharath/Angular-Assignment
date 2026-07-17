import { InjectionToken } from '@angular/core';

export interface PerformanceConfig {
  imageLoadingStrategy: 'lazy' | 'eager';
  enableOnPush: boolean;
}

export const PERFORMANCE_CONFIG = new InjectionToken<PerformanceConfig>('PERFORMANCE_CONFIG');

export const performanceConfig: PerformanceConfig = {
  imageLoadingStrategy: 'lazy',
  enableOnPush: true
};
