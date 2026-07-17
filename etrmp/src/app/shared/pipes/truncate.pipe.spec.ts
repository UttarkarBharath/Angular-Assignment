import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  it('should create an instance', () => {
    const pipe = new TruncatePipe();
    expect(pipe).toBeTruthy();
  });

  it('should truncate long values', () => {
    const pipe = new TruncatePipe();
    expect(pipe.transform('This is a long sentence', 10)).toBe('This is a ...');
  });

  it('should return empty string for empty values', () => {
    const pipe = new TruncatePipe();
    expect(pipe.transform('')).toBe('');
  });
});
