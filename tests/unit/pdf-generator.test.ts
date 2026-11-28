import { describe, it, expect } from 'vitest';
import { generatePrintHtml } from '@/lib/pdf/pdf-generator';

describe('Professional PDF Export Generator (PDF-01)', () => {
  it('generates CJK-ready print HTML and omits sensitive reference codes by default', () => {
    const html = generatePrintHtml({
      tripName: 'Korea Winter Trip — 서울 & 평창',
      startDate: '2026-12-18',
      endDate: '2026-12-27',
      itineraryDays: [
        {
          date: '2026-12-19',
          title: 'Seoul Arrival & Myeongdong',
          activities: [
            { title: 'Check in at Hotel', place: 'Lotte Hotel Seoul' },
            { title: 'Street Food & Shopping', place: 'Myeongdong Night Market' },
          ],
        },
      ],
      includeSensitiveRefs: false,
    });

    expect(html).toContain('Korea Winter Trip — 서울 & 평창');
    expect(html).toContain('Lotte Hotel Seoul');
    expect(html).toContain('Reference codes omitted');
  });
});

