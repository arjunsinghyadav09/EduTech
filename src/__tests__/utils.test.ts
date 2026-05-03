import {
  formatDuration,
  formatCurrency,
  truncate,
  getInitials,
  calculateProgress,
  getLevelColor,
  getStatusColor,
} from '@/lib/utils';

describe('formatDuration', () => {
  it('returns minutes only when under 60', () => {
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(1)).toBe('1m');
  });

  it('returns hours and minutes when 60+', () => {
    expect(formatDuration(90)).toBe('1h 30m');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(125)).toBe('2h 5m');
  });
});

describe('formatCurrency', () => {
  it('returns Free for zero', () => {
    expect(formatCurrency(0)).toBe('Free');
  });

  it('formats INR correctly', () => {
    expect(formatCurrency(999)).toContain('999');
  });
});

describe('truncate', () => {
  it('does not truncate short strings', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates long strings with ellipsis', () => {
    const result = truncate('hello world', 5);
    expect(result).toBe('hello…');
    expect(result.length).toBe(6);
  });
});

describe('getInitials', () => {
  it('extracts initials from full name', () => {
    expect(getInitials('Arjun Singh Yadav')).toBe('AS');
  });

  it('handles single name', () => {
    expect(getInitials('Arjun')).toBe('A');
  });
});

describe('calculateProgress', () => {
  it('returns 0 for zero total', () => {
    expect(calculateProgress(0, 0)).toBe(0);
  });

  it('calculates percentage correctly', () => {
    expect(calculateProgress(3, 10)).toBe(30);
    expect(calculateProgress(10, 10)).toBe(100);
  });
});

describe('getLevelColor', () => {
  it('returns correct class for each level', () => {
    expect(getLevelColor('beginner')).toContain('emerald');
    expect(getLevelColor('intermediate')).toContain('amber');
    expect(getLevelColor('advanced')).toContain('red');
    expect(getLevelColor('unknown')).toContain('gray');
  });
});

describe('getStatusColor', () => {
  it('returns emerald for published/completed/graded', () => {
    expect(getStatusColor('published')).toContain('emerald');
    expect(getStatusColor('completed')).toContain('emerald');
    expect(getStatusColor('graded')).toContain('emerald');
  });

  it('returns amber for draft/pending', () => {
    expect(getStatusColor('draft')).toContain('amber');
    expect(getStatusColor('pending')).toContain('amber');
  });
});
