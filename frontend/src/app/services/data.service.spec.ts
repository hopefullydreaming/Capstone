import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { DataService } from './data.service';
import { environment } from '../../environments/environment';

describe('DataService', () => {
  let service: DataService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/api`;
  const apiUrlHomebrew = `${environment.apiUrl}/api/homebrew`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(DataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call player API endpoints with expected methods', () => {
    service.postCharacter({ row_id: null } as any).subscribe();
    service.deleteCharacter(10).subscribe();
    service.putCharacterData({ data: '{}' }, 10).subscribe();
    service.putCharacterName({ name: 'Updated' }, 10).subscribe();
    service.getClassOptions('fightingStyle', 2).subscribe();
    service.getBackgrounds().subscribe();
    service.getClasses().subscribe();
    service.getSources().subscribe();
    service.getAllSubclasses().subscribe();
    service.getSpecies().subscribe();
    service.getAllSubspecies().subscribe();
    service.getClassFeatures(1, 2, 3).subscribe();
    service.getClassData(1).subscribe();
    service.getSpeciesFeatures(2, 4).subscribe();
    service.getCharacterListing().subscribe();
    service.getCharacterRecord(99).subscribe();

    const cases = [
      ['POST', `${apiUrl}/character`],
      ['DELETE', `${apiUrl}/character/10`],
      ['PUT', `${apiUrl}/character/data/10`],
      ['PUT', `${apiUrl}/character/name/10`],
      ['GET', `${apiUrl}/class_options/2/fightingStyle`],
      ['GET', `${apiUrl}/background`],
      ['GET', `${apiUrl}/class`],
      ['GET', `${apiUrl}/sources`],
      ['GET', `${apiUrl}/subclass`],
      ['GET', `${apiUrl}/species`],
      ['GET', `${apiUrl}/subspecies`],
      ['GET', `${apiUrl}/class_features/1/3/2`],
      ['GET', `${apiUrl}/class_data/1/`],
      ['GET', `${apiUrl}/species_features/2/4`],
      ['GET', `${apiUrl}/character`],
      ['GET', `${apiUrl}/character/99`]
    ];

    cases.forEach(([method, url]) => {
      const req = httpMock.expectOne((request) => request.url === url && request.method === method);
      expect(req.request.method).toBe(method);
      req.flush(method === 'GET' ? [] : {});
    });
  });

  it('should call homebrew API endpoints with expected methods', () => {
    service.getHBClasses().subscribe();
    service.getHBSubclasses().subscribe();
    service.getOneHBSubclasses(5).subscribe();
    service.postHBSubclass({ name: 'HB Sub' }).subscribe();
    service.putHBSubclass({ name: 'HB Sub' }, 5).subscribe();
    service.deleteHBSublcass(5).subscribe();
    service.getHBClassFeatures(1, 5).subscribe();
    service.putHBClassFeature({ name: 'Feat' }, 3).subscribe();
    service.getHBSpecies().subscribe();
    service.getHBSubspecies().subscribe();

    const cases = [
      ['GET', `${apiUrlHomebrew}/class`],
      ['GET', `${apiUrlHomebrew}/subclass`],
      ['GET', `${apiUrlHomebrew}/subclass/5`],
      ['POST', `${apiUrlHomebrew}/subclass`],
      ['PUT', `${apiUrlHomebrew}/subclass/5`],
      ['DELETE', `${apiUrlHomebrew}/subclass/5`],
      ['GET', `${apiUrlHomebrew}/class_features/1/5`],
      ['PUT', `${apiUrlHomebrew}/class_feature/3`],
      ['GET', `${apiUrlHomebrew}/species`],
      ['GET', `${apiUrlHomebrew}/subspecies`]
    ];

    cases.forEach(([method, url]) => {
      const req = httpMock.expectOne((request) => request.url === url && request.method === method);
      expect(req.request.method).toBe(method);
      req.flush(method === 'GET' ? [] : {});
    });
  });
});
