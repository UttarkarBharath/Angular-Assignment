declare module 'rxjs' {
  export class BehaviorSubject<T> {
    constructor(initialValue?: T);
    next(value: T): void;
    asObservable(): any;
    readonly value: T;
  }

  export class Subject<T = unknown> {
    next(value?: T): void;
    complete(): void;
    error(err?: unknown): void;
    asObservable(): any;
    pipe(...args: any[]): any;
  }

  export function of<T>(...values: T[]): any;
  export function combineLatest<T>(values: T): any;
  export function from<T>(value: T): any;
  export function forkJoin<T>(values: T): any;
  export function throwError(error: unknown): any;
  export function takeUntil<T>(notifier: any): any;
}

declare module 'rxjs/operators' {
  export function map<T, R>(project: (value: T, index: number) => R): any;
  export function shareReplay<T>(config?: { bufferSize?: number; refCount?: boolean }): any;
  export function tap<T>(observer?: (value: T) => void): any;
  export function switchMap<T, R>(project: (value: T) => any): any;
  export function mergeMap<T, R>(project: (value: T) => any): any;
  export function delay<T>(ms: number): any;
  export function toArray<T>(): any;
  export function catchError<T>(selector: (err: any) => any): any;
  export function finalize<T>(callback: () => void): any;
  export function startWith<T>(value: T): any;
  export function takeUntil<T>(notifier: any): any;
}
