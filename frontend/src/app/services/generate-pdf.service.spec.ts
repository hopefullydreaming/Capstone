import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { GeneratePdfService } from './generate-pdf.service';
import { DataService } from './data.service';

describe('GeneratePdfService', () => {
  let service: GeneratePdfService;
  let dataServiceMock: { getClassOptions: ReturnType<typeof vi.fn> };

  const sampleData: any = {
    name: 'Hero',
    class_name: 'Fighter',
    level: 5,
    max_hp: 30,
    hit_dice: 5,
    ac: 16,
    speed: [{ speed: 30 }],
    stats: { str: 16, dex: 14, con: 12, int: 10, wis: 8, cha: 13 },
    senses: [],
    tools: {},
    armor: [],
    weapons: [],
    skills: { perception: 1, acrobatics: 0.5 },
    saves: { str: 1 },
    choices: {},
    class_opts: {},
    resources: [],
    background_feature: 'A feature',
    background_feature_name: 'Background',
    class_features: [],
    species_features: [],
    class_options: []
  };

  beforeEach(() => {
    dataServiceMock = {
      getClassOptions: vi.fn(() => of([{ name: 'Opt', description: 'Desc' }]))
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: DataService, useValue: dataServiceMock },
        { provide: HttpClient, useValue: {} }
      ]
    });
    service = TestBed.inject(GeneratePdfService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should resolve class options from data service', async () => {
    const result = await service.getClassOptions('fightingStyle', 2);

    expect(dataServiceMock['getClassOptions']).toHaveBeenCalledWith('fightingStyle', 2);
    expect(result).toEqual([{ name: 'Opt', description: 'Desc' }]);
  });

  it('should resolve empty class options', async () => {
    dataServiceMock['getClassOptions'].mockReturnValueOnce(of([]));

    const result = await service.getClassOptions('none', 1);

    expect(result).toEqual([]);
  });

  it('should format positive and negative modifiers', () => {
    expect(service.formatModifier(3)).toBe('+3');
    expect(service.formatModifier(-2)).toBe('-2');
  });

  it('should compute ability modifiers for mapped and unknown abilities', () => {
    const stats = sampleData.stats;

    expect(service.getModifier('dex', stats)).toBe(2);
    expect(service.getModifier('unknown', stats)).toBe(-5);
  });

  it('should get proficiency from skills first', () => {
    expect(service.getProf('acrobatics', { acrobatics: 0.5 }, { acrobatics: 1 })).toBe(0.5);
  });

  it('should get proficiency from saves when skills missing', () => {
    expect(service.getProf('str', undefined, { str: 1 })).toBe(1);
  });

  it('should return proficiency display symbols', () => {
    expect(service.getProfDisplay('acrobatics', { acrobatics: 0.5 }, null)).toBe('◐');
    expect(service.getProfDisplay('str', null, { str: 1 })).toBe('◉');
  });

  it('should return default display symbol for no proficiency', () => {
    expect(service.getProfDisplay('athletics', {}, {})).toBe('◎');
  });

  it('should calculate formatted display modifiers', () => {
    const stats = sampleData.stats;

    expect(service.displayModifier('dex', stats, 5, { dex: 0.5 }, null)).toBe('+3');
    expect(service.displayModifier('wis', stats, 1, {}, null)).toBe('-1');
  });

  it('should calculate numeric modifiers', () => {
    const stats = sampleData.stats;

    expect(service.getNumberModifier('perception', stats, 5, { perception: 1 })).toBe(2);
    expect(service.getNumberModifier('athletics', stats, 1, {})).toBe(3);
  });

  it('should center text based on mock font width', () => {
    const mockFont: any = { widthOfTextAtSize: vi.fn(() => 20) };

    const centered = (service as any).centerText('abc', 100, 10, mockFont);

    expect(centered).toBe(40);
  });

  it('should place text differently with different measured widths', () => {
    const mockFont: any = { widthOfTextAtSize: vi.fn((text: string) => text.length * 5) };

    const small = (service as any).centerText('ab', 100, 10, mockFont);
    const large = (service as any).centerText('abcdefgh', 100, 10, mockFont);

    expect(small).toBeGreaterThan(large);
  });

  it('should render multiline text and reduce Y', () => {
    const page: any = { drawText: vi.fn() };
    const font: any = { widthOfTextAtSize: vi.fn((t: string) => t.length * 4) };

    const endY = (service as any).multiLineText(page, font, 'line one\nline two', 100, 10, 12, 200);

    expect(page.drawText).toHaveBeenCalled();
    expect(endY).toBeLessThan(100);
  });

  it('should wrap long multiline text when width is small', () => {
    const page: any = { drawText: vi.fn() };
    const font: any = { widthOfTextAtSize: vi.fn((t: string) => t.length * 10) };

    const endY = (service as any).multiLineText(page, font, 'alpha beta gamma', 120, 10, 12, 30);

    expect(page.drawText.mock.calls.length).toBeGreaterThan(1);
    expect(endY).toBeLessThan(120);
  });

  it('should draw page 1 using section drawers', () => {
    const page: any = { drawText: vi.fn(), drawRectangle: vi.fn() };
    const font: any = { widthOfTextAtSize: vi.fn(() => 20) };
    const attrsSpy = vi.spyOn(service as any, 'drawAttributesGrid').mockImplementation(() => {});
    const vitalsSpy = vi.spyOn(service as any, 'drawCoreVitalsGrid').mockImplementation(() => {});
    const skillsSpy = vi.spyOn(service as any, 'drawSkillsGrid').mockImplementation(() => {});
    const profSpy = vi.spyOn(service as any, 'drawProficienciesGrid').mockImplementation(() => {});

    service.drawPage1(page, font, sampleData);

    expect(attrsSpy).toHaveBeenCalled();
    expect(vitalsSpy).toHaveBeenCalled();
    expect(skillsSpy).toHaveBeenCalled();
    expect(profSpy).toHaveBeenCalled();
  });

  it('should draw page 1 even when senses and resources exist', () => {
    const page: any = { drawText: vi.fn(), drawRectangle: vi.fn() };
    const font: any = { widthOfTextAtSize: vi.fn(() => 20) };

    expect(() => service.drawPage1(page, font, { ...sampleData, senses: [{ name: 'Darkvision', value: '60 ft.' }], resources: [{ name: 'Rage', uses: 2, recharge: 'Long Rest' }] })).not.toThrow();
  });

  it('should paginate long text and add pages when space runs out', () => {
    const page = { drawText: vi.fn() };
    const doc: any = { addPage: vi.fn(() => page) };
    const font: any = { widthOfTextAtSize: vi.fn((t: string) => t.length * 20) };
    const features = [
      { name: 'Feature One', description: 'word '.repeat(80) },
      { name: 'Feature Two', description: 'word '.repeat(80) }
    ];

    (service as any).paginateLongText(doc, features, font);

    expect(doc.addPage).toHaveBeenCalled();
    expect(page.drawText).toHaveBeenCalled();
  });

  it('should paginate list entries and handle indented bullets', () => {
    const page = { drawText: vi.fn() };
    const doc: any = { addPage: vi.fn(() => page) };
    const font: any = { widthOfTextAtSize: vi.fn((t: string) => t.length * 4) };

    (service as any).paginateLongText(doc, [{ name: 'Feature', description: '\\t choice one\nplain line' }], font);

    const textCalls = page.drawText.mock.calls.map((call: any[]) => call[0]);
    expect(textCalls.some((t: string) => t.includes('•'))).toBe(true);
  });

  it('should trigger PDF download through anchor element', () => {
    const click = vi.fn();
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue({ href: '', download: '', click } as any);
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    (service as any).triggerDownload(new Uint8Array([1, 2, 3]), 'test.pdf');

    expect(createElementSpy).toHaveBeenCalledWith('a');
    expect(createObjectURLSpy).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock');
  });

  it('should trigger download with Uint8Array view bytes', () => {
    const click = vi.fn();
    vi.spyOn(document, 'createElement').mockReturnValue({ href: '', download: '', click } as any);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock2');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const bytes = new Uint8Array(new ArrayBuffer(8), 2, 4);
    (service as any).triggerDownload(bytes, 'view.pdf');

    expect(click).toHaveBeenCalled();
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock2');
  });

  it('should generate booklet and trigger download when font loads', async () => {
    const mockPage = {
      drawRectangle: vi.fn(),
      drawText: vi.fn(),
      drawPage: vi.fn(),
      node: { has: vi.fn(() => true) }
    };
    const pages: any[] = [];
    const sequentialDoc: any = {
      registerFontkit: vi.fn(),
      embedFont: vi.fn(async () => ({ widthOfTextAtSize: vi.fn(() => 10) })),
      setTitle: vi.fn(),
      addPage: vi.fn(() => {
        pages.push(mockPage);
        return mockPage;
      }),
      getPageCount: vi.fn(() => Math.max(4, pages.length || 2)),
      getPages: vi.fn(() => pages.length ? pages : [mockPage, mockPage, mockPage, mockPage]),
      save: vi.fn(async () => new Uint8Array([1, 2, 3]))
    };
    const finalDoc: any = {
      embedPdf: vi.fn(async () => [{}, {}, {}, {}]),
      addPage: vi.fn(() => ({ drawPage: vi.fn() })),
      setTitle: vi.fn(),
      save: vi.fn(async () => new Uint8Array([4, 5, 6]))
    };

    vi.spyOn(PDFDocument, 'create')
      .mockResolvedValueOnce(sequentialDoc)
      .mockResolvedValueOnce(finalDoc);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(16) } as any);
    const triggerSpy = vi.spyOn(service as any, 'triggerDownload').mockImplementation(() => {});
    vi.spyOn(service as any, 'drawPage1').mockImplementation(() => {});
    vi.spyOn(service as any, 'drawPage2').mockImplementation(() => {});
    vi.spyOn(service as any, 'paginateLongText').mockImplementation(() => {});

    await service.generateAccessibleBooklet(sampleData);

    expect(triggerSpy).toHaveBeenCalled();
  });

  it('should throw when font fetch fails in booklet generation', async () => {
    const sequentialDoc: any = {
      registerFontkit: vi.fn(),
      embedFont: vi.fn(),
      setTitle: vi.fn(),
      addPage: vi.fn(),
      getPageCount: vi.fn(() => 2),
      getPages: vi.fn(() => []),
      save: vi.fn(async () => new Uint8Array([1]))
    };

    vi.spyOn(PDFDocument, 'create').mockResolvedValue(sequentialDoc);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 404 } as any);

    await expect(service.generateAccessibleBooklet(sampleData)).rejects.toThrow('Font failed to load: 404');
  });
});
